import { NextResponse } from "next/server"
import { OpenAI } from "openai"
import pdf from "pdf-parse"
import { createClient } from "@/lib/supabase/server"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

// Chunk text into ~800 token pieces
function chunkText(text: string, maxTokens: number = 800): string[] {
  const words = text.split(/\s+/)
  const chunks: string[] = []
  let currentChunk: string[] = []
  let currentTokens = 0

  // Rough estimate: 1 token ≈ 0.75 words
  const wordsPerToken = 0.75
  const maxWords = Math.floor(maxTokens / wordsPerToken)

  for (const word of words) {
    currentChunk.push(word)
    currentTokens++

    if (currentTokens >= maxWords) {
      chunks.push(currentChunk.join(" "))
      currentChunk = []
      currentTokens = 0
    }
  }

  if (currentChunk.length > 0) {
    chunks.push(currentChunk.join(" "))
  }

  return chunks
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const documentId = formData.get("documentId") as string

    if (!documentId) {
      return NextResponse.json(
        { error: "Document ID required" },
        { status: 400 }
      )
    }

    const supabase = createClient()

    // 1. Get document info
    const { data: document, error: docError } = await supabase
      .from("medical_documents")
      .select("file_path, title")
      .eq("id", documentId)
      .single()

    if (docError || !document) {
      return NextResponse.json(
        { error: "Document not found" },
        { status: 404 }
      )
    }

    // 2. Download PDF from storage
    const { data: fileData, error: fileError } = await supabase.storage
      .from("medical-docs")
      .download(document.file_path)

    if (fileError || !fileData) {
      return NextResponse.json(
        { error: "Failed to download PDF" },
        { status: 500 }
      )
    }

    // 3. Extract text from PDF
    const pdfBuffer = Buffer.from(await fileData.arrayBuffer())
    const pdfData = await pdf(pdfBuffer)
    const extractedText = pdfData.text

    if (!extractedText || extractedText.trim().length === 0) {
      return NextResponse.json(
        { error: "No text found in PDF" },
        { status: 400 }
      )
    }

    // 4. Chunk the text
    const chunks = chunkText(extractedText, 800)

    // 5. Generate embeddings for each chunk
    const chunksWithEmbeddings = []

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i]

      const embeddingResponse = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: chunk,
      })

      const embedding = embeddingResponse.data[0].embedding

      chunksWithEmbeddings.push({
        document_id: documentId,
        content: chunk,
        embedding,
        metadata: {
          chunk_index: i,
          total_chunks: chunks.length,
          source_title: document.title,
        },
      })
    }

    // 6. Save chunks to database
    const { error: insertError } = await supabase
      .from("document_chunks")
      .insert(chunksWithEmbeddings)

    if (insertError) {
      return NextResponse.json(
        { error: "Failed to save chunks: " + insertError.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: `PDF processed into ${chunks.length} chunks`,
      totalChunks: chunks.length,
    })
  } catch (error) {
    console.error("Embedding error:", error)
    return NextResponse.json(
      { error: "Failed to process PDF" },
      { status: 500 }
    )
  }
}
