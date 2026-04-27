"use client"

import { useEffect, useState } from "react"
import { Patient } from "@/types"
import { createClient } from "@/lib/supabase/client"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"

interface PatientSelectorProps {
  value: string
  onChange: (value: string) => void
}

export function PatientSelector({ value, onChange }: PatientSelectorProps) {
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function fetchPatients() {
      const { data, error } = await supabase
        .from("patients")
        .select("id, full_name")
        .order("full_name", { ascending: true })

      if (!error && data) {
        setPatients(data)
      }
      setLoading(false)
    }

    fetchPatients()
  }, [supabase])

  return (
    <div className="space-y-2">
      <Label htmlFor="patient">Bemor *</Label>
      <Select value={value} onValueChange={onChange} disabled={loading}>
        <SelectTrigger>
          <SelectValue placeholder="Bemorni tanlang..." />
        </SelectTrigger>
        <SelectContent>
          {patients.map((patient) => (
            <SelectItem key={patient.id} value={patient.id}>
              {patient.full_name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
