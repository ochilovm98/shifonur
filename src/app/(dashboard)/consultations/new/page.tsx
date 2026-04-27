import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { NewConsultationForm } from "@/components/consultations/NewConsultationForm"

export default function NewConsultationPage() {
  return (
    <div className="max-w-3xl">
      <h2 className="text-2xl font-bold mb-6">Yangi konsultatsiya</h2>
      <Card>
        <CardHeader>
          <CardTitle>Konsultatsiya ma&apos;lumotlari</CardTitle>
        </CardHeader>
        <CardContent>
          <NewConsultationForm />
        </CardContent>
      </Card>
    </div>
  )
}
