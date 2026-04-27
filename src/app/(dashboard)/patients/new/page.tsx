import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { NewPatientForm } from "@/components/patients/NewPatientForm"

export default function NewPatientPage() {
  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold mb-6">Yangi bemor qo&apos;shish</h2>
      <Card>
        <CardHeader>
          <CardTitle>Bemor ma&apos;lumotlari</CardTitle>
        </CardHeader>
        <CardContent>
          <NewPatientForm />
        </CardContent>
      </Card>
    </div>
  )
}
