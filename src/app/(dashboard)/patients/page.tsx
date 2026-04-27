import Link from "next/link"
import { Button } from "@/components/ui/button"
import { PatientTable } from "@/components/patients/PatientTable"
import { createClient } from "@/lib/supabase/server"

export default async function PatientsPage() {
  const supabase = createClient()

  const { data: patients, error } = await supabase
    .from("patients")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching patients:", error)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Bemorlar</h2>
        <Button asChild>
          <Link href="/patients/new">Yangi bemor</Link>
        </Button>
      </div>

      <PatientTable patients={patients || []} />
    </div>
  )
}
