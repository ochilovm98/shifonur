import Link from "next/link"
import { notFound } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"

interface PatientDetailPageProps {
  params: { id: string }
}

export default async function PatientDetailPage({ params }: PatientDetailPageProps) {
  const supabase = createClient()

  const { data: patient } = await supabase
    .from("patients")
    .select("*")
    .eq("id", params.id)
    .single()

  if (!patient) {
    notFound()
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-"
    return new Date(dateString).toLocaleDateString("uz-UZ")
  }

  const getGenderLabel = (gender: string | null) => {
    switch (gender) {
      case "male":
        return "Erkak"
      case "female":
        return "Ayol"
      case "other":
        return "Boshqa"
      default:
        return "-"
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">{patient.full_name}</h2>
        <Button variant="outline" asChild>
          <Link href="/patients">Orqaga</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bemor ma&apos;lumotlari</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Tug&apos;ilgan sana</p>
              <p className="font-medium">{formatDate(patient.date_of_birth)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Jins</p>
              <p className="font-medium">{getGenderLabel(patient.gender)}</p>
            </div>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Telefon</p>
            <p className="font-medium">{patient.phone || "-"}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Manzil</p>
            <p className="font-medium">{patient.address || "-"}</p>
          </div>

          {patient.notes && (
            <div>
              <p className="text-sm text-muted-foreground">Izohlar</p>
              <p className="font-medium">{patient.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Konsultatsiyalar tarixi</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Hozircha konsultatsiyalar yo&apos;q</p>
        </CardContent>
      </Card>
    </div>
  )
}
