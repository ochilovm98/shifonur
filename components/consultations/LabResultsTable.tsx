"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Trash2 } from "lucide-react"

export interface LabResultRow {
  id: string
  test_name: string
  value: string
  unit: string
  reference_min: string
  reference_max: string
}

interface LabResultsTableProps {
  value: LabResultRow[]
  onChange: (value: LabResultRow[]) => void
}

export function LabResultsTable({ value, onChange }: LabResultsTableProps) {
  const addRow = () => {
    const newRow: LabResultRow = {
      id: crypto.randomUUID(),
      test_name: "",
      value: "",
      unit: "",
      reference_min: "",
      reference_max: "",
    }
    onChange([...value, newRow])
  }

  const removeRow = (id: string) => {
    onChange(value.filter((row) => row.id !== id))
  }

  const updateRow = (id: string, field: keyof LabResultRow, newValue: string) => {
    onChange(
      value.map((row) =>
        row.id === id ? { ...row, [field]: newValue } : row
      )
    )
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
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <Label>Lab natijalari</Label>
        <Button type="button" variant="outline" size="sm" onClick={addRow}>
          <Plus className="h-4 w-4 mr-2" />
          Qator qo&apos;shish
        </Button>
      </div>

      <div className="border rounded-md overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="px-3 py-2 text-left font-medium">Tahlil nomi</th>
              <th className="px-3 py-2 text-left font-medium">Qiymat</th>
              <th className="px-3 py-2 text-left font-medium">Birlik</th>
              <th className="px-3 py-2 text-left font-medium">Me&apos;yor (min-max)</th>
              <th className="px-3 py-2 text-left font-medium w-10"></th>
            </tr>
          </thead>
          <tbody>
            {value.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-4 text-center text-muted-foreground">
                  Hali tahlil qo&apos;shilmagan
                </td>
              </tr>
            ) : (
              value.map((row) => (
                <tr key={row.id} className="border-t">
                  <td className="px-3 py-2">
                    <Input
                      value={row.test_name}
                      onChange={(e) => updateRow(row.id, "test_name", e.target.value)}
                      placeholder="Masalan: Gemoglobin"
                      className="h-8"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      type="number"
                      step="0.01"
                      value={row.value}
                      onChange={(e) => updateRow(row.id, "value", e.target.value)}
                      placeholder="140"
                      className={`h-8 ${isAbnormal(row) ? "text-red-600 font-bold border-red-300" : ""}`}
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      value={row.unit}
                      onChange={(e) => updateRow(row.id, "unit", e.target.value)}
                      placeholder="g/L"
                      className="h-8 w-20"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="0.01"
                        value={row.reference_min}
                        onChange={(e) => updateRow(row.id, "reference_min", e.target.value)}
                        placeholder="120"
                        className="h-8 w-20"
                      />
                      <span className="text-muted-foreground">-</span>
                      <Input
                        type="number"
                        step="0.01"
                        value={row.reference_max}
                        onChange={(e) => updateRow(row.id, "reference_max", e.target.value)}
                        placeholder="160"
                        className="h-8 w-20"
                      />
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => removeRow(row.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
