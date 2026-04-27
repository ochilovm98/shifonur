"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"
import { FileText, Upload, Trash2, Loader2, BookOpen } from "lucide-react"

interface Document {
  id: string
  title: string
  source: string | null
  file_path: string | null
  created_at: string
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [title, setTitle] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const supabase = createClient()

  useEffect(() => {
    fetchDocuments()
  }, [])

  async function fetchDocuments() {
    const { data, error } = await supabase
      .from("medical_documents")
      .select("*")
      .order("created_at", { ascending: false })

    if (!error && data) {
      setDocuments(data)
    }
    setLoading(false)
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    if (!file || !title.trim()) {
      toast.error("Iltimos, fayl va nom kiriting")
      return
    }

    if (file.type !== "application/pdf") {
      toast.error("Faqat PDF fayllar qabul qilinadi")
      return
    }

    setUploading(true)

    try {
      // 1. Upload to Supabase Storage
      const fileExt = file.name.split(".").pop()
      const fileName = `${crypto.randomUUID()}.${fileExt}`
      const filePath = `documents/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from("medical-docs")
        .upload(filePath, file)

      if (uploadError) {
        toast.error("Fayl yuklashda xatolik: " + uploadError.message)
        return
      }

      // 2. Save document record
      const { data: doc, error: docError } = await supabase
        .from("medical_documents")
        .insert({
          title: title.trim(),
          source: file.name,
          file_path: filePath,
        })
        .select()
        .single()

      if (docError) {
        toast.error("Ma'lumotlar bazasiga saqlashda xatolik")
        return
      }

      // 3. Process embeddings in background
      const formData = new FormData()
      formData.append("documentId", doc.id)

      const response = await fetch("/api/embeddings", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        toast.error("Vektorlashtirishda xatolik: " + error.error)
        return
      }

      toast.success("Hujjat muvaffaqiyatli yuklandi va vektorlashtirildi!")
      setTitle("")
      setFile(null)
      fetchDocuments()
    } catch (error) {
      toast.error("Yuklashda xatolik yuz berdi")
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(id: string, filePath: string | null) {
    if (!confirm("Haqiqatan ham o'chirmoqchimisiz?")) return

    try {
      // Delete from storage
      if (filePath) {
        await supabase.storage.from("medical-docs").remove([filePath])
      }

      // Delete document record (cascades to chunks)
      await supabase.from("medical_documents").delete().eq("id", id)

      toast.success("Hujjat o'chirildi")
      fetchDocuments()
    } catch (error) {
      toast.error("O'chirishda xatolik")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Tibbiy Kutubxona</h2>
          <p className="text-muted-foreground">
            PDF hujjatlarni yuklang, AI ulardan foydalanib tashxis qo&apos;yadi
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Yangi hujjat yuklash
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleUpload} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Hujjat nomi *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Masalan: Gemorragik insult SSV"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="file">PDF fayl *</Label>
                <Input
                  id="file"
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  required
                />
              </div>
            </div>
            <Button type="submit" disabled={uploading}>
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Yuklanmoqda va vektorlashtirilmoqda...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Yuklash va vektorlashtirish
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Kutubxonadagi hujjatlar ({documents.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {documents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Hozircha hujjatlar yo&apos;q</p>
              <p className="text-sm">Yuqoridagi forma orqali PDF yuklang</p>
            </div>
          ) : (
            <div className="space-y-2">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-blue-500" />
                    <div>
                      <h4 className="font-medium">{doc.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        {doc.source} • {new Date(doc.created_at).toLocaleDateString("uz-UZ")}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(doc.id, doc.file_path)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
