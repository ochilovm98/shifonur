"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"
import { Consultation, LabResult, Patient } from "@/types"
import { Brain, ArrowLeft, Loader2, AlertTriangle, CheckCircle, Info } from "lucide-react"

interface DiagnosisResult {
  diagnosis: string
  differential_dx: string[]
  urgency_level: "low" | "medium" | "high" | "critical"
  urgency_reason: string
  recommendations: string
  suggested_tests: string
  key_symptoms: string[]
  warning_flags: string[]
}

export default function ConsultationDetailPage() {
  const params = useParams()
  const consultationId = params.id as string
  const supabase = createClient()

  const [consultation, setConsultation] = useState<(Consultation & { patients: Patient; lab_results: LabResult[] }) | null>(null)
  const [loading, setLoading] = useState(true)
  const [diagnosing, setDiagnosing] = useState(false)
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null)

  useEffect(() => {
    async function fetchConsultation() {
      const { data, error } = await supabase
        .from("consultations")
        .select(`
          *,
          patients:patient_id (*),
          lab_results (*)
        `)
        .eq("id", consultationId)
        .single()

      if (!error && data) {
        setConsultation(data as unknown as (Consultation & { patients: Patient; lab_results: LabResult[] }))
        if (data.differential_dx) {
          setDiagnosis(data.differential_dx as unknown as DiagnosisResult)
        }
      } else {
        toast.error("Konsultatsiya topilmadi")
      }
      setLoading(false)
    }

    fetchConsultation()
  }, [consultationId, supabase])

  const handleAIDiagnosis = async () => {
    setDiagnosing(true)
    try {
      const response = await fetch("/api/diagnosis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ consultationId }),
      })

      const result = await response.json()

      if (result.success) {
        setDiagnosis(result.diagnosis)
        toast.success("AI tahlili tayyor!")
      } else {
        toast.error(result.error || "Tahlil qilishda xatolik")
      }
    } catch (error) {
      toast.error("AI tahlili ishlamadi")
    } finally {
      setDiagnosing(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("uz-UZ", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getUrgencyColor = (level: string) => {
    switch (level) {
      case "critical":
        return "bg-red-500 text-white"
      case "high":
        return "bg-orange-500 text-white"
      case "medium":
        return "bg-yellow-500 text-black"
      default:
        return "bg-green-500 text-white"
    }
  }

  const getUrgencyLabel = (level: string) => {
    switch (level) {
      case "critical":
        return "Shoshilinch"
      case "high":
        return "Yuqori"
      case "medium":
        return "O'rta"
      default:
        return "Past"
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!consultation) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Konsultatsiya topilmadi</p>
        <Button className="mt-4" asChild>
          <Link href="/consultations">Orqaga</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <Button variant="ghost" size="sm" asChild className="mb-2">
            <Link href="/consultations">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Orqaga
            </Link>
          </Button>
          <h2 className="text-2xl font-bold">{consultation.patients?.full_name}</h2>
          <p className="text-sm text-muted-foreground">{formatDate(consultation.created_at)}</p>
        </div>
        <Button
          onClick={handleAIDiagnosis}
          disabled={diagnosing}
          className="bg-gradient-to-r from-blue-500 to-purple-500"
        >
          {diagnosing ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Tahlil qilinyapti...
            </>
          ) : (
            <>
              <Brain className="h-4 w-4 mr-2" />
              AI Diagnostika
            </>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Patient Info */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Shikoyatlar</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap">{consultation.symptoms}</p>
            </CardContent>
          </Card>

          {consultation.anamnesis && (
            <Card>
              <CardHeader>
                <CardTitle>Anamnez</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-muted-foreground">{consultation.anamnesis}</p>
              </CardContent>
            </Card>
          )}

          {consultation.lab_results?.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Lab Natijalar</CardTitle>
              </CardHeader>
              <CardContent>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Tahlil</th>
                      <th className="text-left py-2">Qiymat</th>
                      <th className="text-left py-2">Me'yor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {consultation.lab_results.map((lab) => (
                      <tr key={lab.id} className="border-b last:border-0">
                        <td className="py-2">{lab.test_name}</td>
                        <td className={`py-2 font-medium ${lab.is_abnormal ? "text-red-600" : ""}`}>
                          {lab.value} {lab.unit}
                        </td>
                        <td className="py-2 text-muted-foreground text-xs">
                          {lab.reference_min}-{lab.reference_max}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column - AI Diagnosis */}
        <div>
          {diagnosis ? (
            <Card className="border-l-4 border-l-blue-500">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-blue-500" />
                    AI Tahlili
                  </CardTitle>
                  <Badge className={getUrgencyColor(diagnosis.urgency_level)}>
                    {getUrgencyLabel(diagnosis.urgency_level)} daraja
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-lg text-blue-600">{diagnosis.diagnosis}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{diagnosis.urgency_reason}</p>
                </div>

                {diagnosis.differential_dx?.length > 0 && (
                  <div>
                    <h5 className="font-medium text-sm text-muted-foreground mb-2">Differential tashxis:</h5>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      {diagnosis.differential_dx.map((dx, i) => (
                        <li key={i}>{dx}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {diagnosis.warning_flags?.length > 0 && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-red-700 font-medium mb-2">
                      <AlertTriangle className="h-4 w-4" />
                      Ogohlantirishlar
                    </div>
                    <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
                      {diagnosis.warning_flags.map((flag, i) => (
                        <li key={i}>{flag}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-green-700 font-medium mb-2">
                    <CheckCircle className="h-4 w-4" />
                    Tavsiyalar
                  </div>
                  <p className="text-sm text-green-800 whitespace-pre-wrap">{diagnosis.recommendations}</p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-blue-700 font-medium mb-2">
                    <Info className="h-4 w-4" />
                    Qo'shimcha tahlillar
                  </div>
                  <p className="text-sm text-blue-800">{diagnosis.suggested_tests}</p>
                </div>

                <div className="pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={handleAIDiagnosis}
                    disabled={diagnosing}
                  >
                    {diagnosing ? "Yangilanyapti..." : "Qayta tahlil qilish"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="bg-muted/50 border-dashed">
              <CardContent className="py-12 text-center">
                <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold text-lg mb-2">AI Diagnostika</h3>
                <p className="text-muted-foreground mb-4">
                  Sun&apos;iy intellekt yordamida tahlil qilish uchun tugmani bosing.
                  AI simptomlar va lab natijalar asosida tavsiyalar beradi.
                </p>
                <Button
                  onClick={handleAIDiagnosis}
                  disabled={diagnosing}
                  className="bg-gradient-to-r from-blue-500 to-purple-500"
                >
                  {diagnosing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Tahlil qilinyapti...
                    </>
                  ) : (
                    <>
                      <Brain className="h-4 w-4 mr-2" />
                      Tahlil qilish
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
