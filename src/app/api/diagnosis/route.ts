import { NextResponse } from "next/server"
import { OpenAI } from "openai"
import { createClient } from "@/lib/supabase/server"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: Request) {
  try {
    const { consultationId } = await request.json()

    if (!consultationId) {
      return NextResponse.json(
        { error: "Consultation ID is required" },
        { status: 400 }
      )
    }

    const supabase = createClient()

    // 1. Fetch consultation with patient info and lab results
    const { data: consultation, error: consultError } = await supabase
      .from("consultations")
      .select(`
        *,
        patients:patient_id (full_name, gender, date_of_birth),
        lab_results (*)
      `)
      .eq("id", consultationId)
      .single()

    if (consultError || !consultation) {
      return NextResponse.json(
        { error: "Consultation not found" },
        { status: 404 }
      )
    }

    // 2. Create embedding from symptoms
    const symptomsText = `${consultation.symptoms} ${consultation.anamnesis || ""}`
    const embeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: symptomsText,
    })

    const embedding = embeddingResponse.data[0].embedding

    // 3. Search similar medical context using match_chunks RPC
    const { data: similarChunks, error: searchError } = await supabase.rpc(
      "match_chunks",
      {
        query_embedding: embedding,
        match_count: 5,
      }
    )

    if (searchError) {
      console.error("Vector search error:", searchError)
    }

    // 4. Prepare medical context for AI
    const medicalContext = similarChunks
      ? similarChunks.map((chunk: { content: string; similarity: number }) => 
          `[${Math.round(chunk.similarity * 100)}% match] ${chunk.content}`
        ).join("\n\n")
      : "No relevant medical literature found."

    // 5. Prepare lab results summary
    const labResultsText = consultation.lab_results?.length > 0
      ? consultation.lab_results.map((lab: { test_name: string; value: number | null; unit: string | null; reference_min: number | null; reference_max: number | null; is_abnormal: boolean }) => 
          `- ${lab.test_name}: ${lab.value || "N/A"} ${lab.unit || ""} (Reference: ${lab.reference_min || "?"}-${lab.reference_max || "?"}) ${lab.is_abnormal ? "[ABNORMAL]" : ""}`
        ).join("\n")
      : "No lab results available."

    // 6. Call GPT-4o-mini for diagnosis
    const aiResponse = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are an experienced medical doctor AI assistant. Based on patient symptoms, lab results, and medical literature, provide a differential diagnosis with urgency assessment.

Return ONLY a valid JSON object with this exact structure:
{
  "diagnosis": "Primary suspected diagnosis with brief explanation",
  "differential_dx": ["Alternative diagnosis 1", "Alternative diagnosis 2"],
  "urgency_level": "low|medium|high|critical",
  "urgency_reason": "Why this urgency level was assigned",
  "recommendations": "Treatment recommendations and next steps",
  "suggested_tests": "Additional tests that should be performed",
  "key_symptoms": ["symptom 1", "symptom 2"],
  "warning_flags": ["Any red flags or concerning findings"]
}

Important:
- urgency_level MUST be one of: "low", "medium", "high", "critical"
- Be thorough but concise
- Consider both symptoms and abnormal lab values
- Flag any urgent conditions requiring immediate attention`,
        },
        {
          role: "user",
          content: `PATIENT INFORMATION:
Name: ${(consultation.patients as unknown as { full_name: string })?.full_name || "Unknown"}
Gender: ${(consultation.patients as unknown as { gender: string })?.gender || "Unknown"}

SYMPTOMS:
${consultation.symptoms}

ANAMNESIS:
${consultation.anamnesis || "Not provided"}

LAB RESULTS:
${labResultsText}

RELEVANT MEDICAL LITERATURE:
${medicalContext}

Please analyze this case and provide your diagnosis assessment.`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    })

    const aiResult = JSON.parse(aiResponse.choices[0].message.content || "{}")

    // 7. Save AI diagnosis to consultation
    const { error: updateError } = await supabase
      .from("consultations")
      .update({
        differential_dx: aiResult,
        is_scientific_grade: true,
      })
      .eq("id", consultationId)

    if (updateError) {
      console.error("Failed to save diagnosis:", updateError)
    }

    return NextResponse.json({
      success: true,
      diagnosis: aiResult,
      sources: similarChunks || [],
    })
  } catch (error) {
    console.error("Diagnosis API error:", error)
    return NextResponse.json(
      { error: "Failed to generate diagnosis" },
      { status: 500 }
    )
  }
}
