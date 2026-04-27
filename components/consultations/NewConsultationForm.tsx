"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { PatientSelector } from "./PatientSelector"
import { LabResultsTable, LabResultRow } from "./LabResultsTable"
import { createClient } from "@/lib/supabase/client"

export function NewConsultationForm() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [patientId, setPatientId] = useState("")
  const [symptoms, setSymptoms] = useState("")
  const [anamnesis, setAnamnesis] = useState("")
  const [labResults, setLabResults] = useState<LabResultRow[]>([])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!patientId) {
      toast.error("Bemorni tanlang")
      return
    }

    if (!symptoms.trim()) {
      toast.error("Shikoyalarni kiriting")
      return
    }

    setLoading(true)

    try {
      // 1. Create consultation
      const { data: consultation, error: consultError } = await supabase
        .from("consultations")
        .insert({
          patient_id: patientId,
          symptoms: symptoms.trim(),
          anamnesis: anamnesis.trim() || null,
          source: "manual",
        })
        .select()
        .single()

      if (consultError) {
        toast.error(consultError.message)
        return
      }

      // 2. Add lab results if any
      if (labResults.length > 0) {
        const validLabResults = labResults
          .filter((row) => row.test_name.trim() !== "")
          .map((row) => ({
            consultation_id: consultation.id,
            test_name: row.test_name.trim(),
            value: row.value ? parseFloat(row.value) : null,
            unit: row.unit.trim() || null,
            reference_min: row.reference_min ? parseFloat(row.reference_min) : null,
            reference_max: row.reference_max ? parseFloat(row.reference_max) : null,
            is_abnormal: isAbnormal(row),
          }))

        if (validLabResults.length > 0) {
          const { error: labError } = await supabase
            .from("lab_results")
            .insert(validLabResults)

          if (labError) {
            toast.error("Tahlil natijalarini saqlashda xatolik: " + labError.message)
            return
          }
        }
      }

      toast.success("Konsultatsiya muvaffaqiyatli qo&apos;shildi!")
      router.push("/consultations")
      router.refresh()
    } catch (error) {
      toast.error("Xatolik yuz berdi")
    } finally {
      setLoading(false)
    }
  }

  const isAbnormal = (row: LabResultRow): boolean => {
    const val = parseFloat(row.value)
    const min = parseFloat(row.reference_min)
    const max = parseFloat(row.reference_max)

    if (isNaN(val)) return false
    if (!isNaN(min) && val < min) return true
    if (!isNaN(max) && val > max) return true
    return false
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PatientSelector value={patientId} onChange={setPatientId} />

      <div className="space-y-2">
        <Label htmlFor="symptoms">Shikoyatlar *</Label>
        <Textarea
          id="symptoms"
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          placeholder="Bemorning shikoyatlari..."
          rows={4}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="anamnesis">Anamnez</Label>
        <Textarea
          id="anamnesis"
          value={anamnesis}
          onChange={(e) => setAnamnesis(e.target.value)}
          placeholder="Kasallik tarixi, avvalgi davolanishlar..."
          rows={3}
        />
      </div>

      <LabResultsTable value={labResults} onChange={setLabResults} />

      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={loading}>
          {loading ? "Saqlanmoqda..." : "Saqlash"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/consultations")}
        >
          Bekor qilish
        </Button>
      </div>
    </form>
  )
}
