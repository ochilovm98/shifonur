import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createClient } from "@/lib/supabase/server"

export default async function ConsultationsPage() {
  const supabase = createClient()

  const { data: consultations, error } = await supabase
    .from("consultations")
    .select(`
      *,
      patients:patient_id (full_name)
    `)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching consultations:", error)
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

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Konsultatsiyalar</h2>
        <Button asChild>
          <Link href="/consultations/new">Yangi konsultatsiya</Link>
        </Button>
      </div>

      <div className="grid gap-4">
        {consultations && consultations.length > 0 ? (
          consultations.map((consultation) => (
            <Card key={consultation.id}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">
                      {(consultation.patients as unknown as { full_name: string })?.full_name || "Noma'lum bemor"}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {formatDate(consultation.created_at)}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`/consultations/${consultation.id}`}>
                      Batafsil
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  <span className="font-medium">Shikoyatlar: </span>
                  {consultation.symptoms}
                </p>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">Hozircha konsultatsiyalar yo&apos;q</p>
              <Button className="mt-4" asChild>
                <Link href="/consultations/new">Birinchi konsultatsiyani yaratish</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
