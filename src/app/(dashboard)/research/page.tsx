"use client"

import { useState, useEffect } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { createClient } from "@/lib/supabase/client"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts"
import {
  FileText,
  Download,
  Search,
  TrendingUp,
  Users,
  Activity,
  ExternalLink,
} from "lucide-react"

interface SymptomData {
  name: string
  count: number
}

interface LabTrend {
  test_name: string
  avg_value: number
  date: string
}

interface PubMedArticle {
  title: string
  authors: string
  journal: string
  year: string
  url: string
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"]

export default function ResearchPage() {
  const [symptomsData, setSymptomsData] = useState<SymptomData[]>([])
  const [labTrends, setLabTrends] = useState<LabTrend[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [pubMedResults, setPubMedResults] = useState<PubMedArticle[]>([])
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    fetchStatistics()
  }, [])

  async function fetchStatistics() {
    try {
      // Fetch symptoms frequency
      const { data: consultations } = await supabase
        .from("consultations")
        .select("symptoms")

      if (consultations) {
        const symptomCounts: Record<string, number> = {}
        consultations.forEach((c) => {
          const words = c.symptoms.toLowerCase().split(/[,\.\s]+/)
          words.forEach((word) => {
            if (word.length > 3) {
              symptomCounts[word] = (symptomCounts[word] || 0) + 1
            }
          })
        })

        const sortedSymptoms = Object.entries(symptomCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([name, count]) => ({ name, count }))

        setSymptomsData(sortedSymptoms)
      }

      // Fetch lab trends (last 30 days)
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const { data: labs } = await supabase
        .from("lab_results")
        .select("test_name, value, created_at")
        .gte("created_at", thirtyDaysAgo.toISOString())

      if (labs) {
        const trends: LabTrend[] = labs.map((l) => ({
          test_name: l.test_name,
          avg_value: l.value || 0,
          date: new Date(l.created_at).toLocaleDateString("uz-UZ"),
        }))
        setLabTrends(trends.slice(0, 20))
      }
    } catch (error) {
      console.error("Statistics error:", error)
    } finally {
      setLoading(false)
    }
  }

  async function searchPubMed() {
    if (!searchQuery.trim()) {
      toast.error("Qidiruv so'rovini kiriting")
      return
    }

    setSearching(true)
    try {
      const response = await fetch(
        `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(
          searchQuery
        )}&retmode=json&retmax=5`
      )
      const data = await response.json()
      const ids = data.esearchresult.idlist

      if (ids.length === 0) {
        setPubMedResults([])
        toast.info("Maqolalar topilmadi")
        return
      }

      // Fetch article details
      const summaryResponse = await fetch(
        `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${ids.join(
          ","
        )}&retmode=json`
      )
      const summaryData = await summaryResponse.json()

      const articles: PubMedArticle[] = ids.map((id: string) => {
        const article = summaryData.result[id]
        return {
          title: article?.title || "Noma'lum sarlavha",
          authors: article?.authors?.[0]?.name + " va boshq." || "Noma'lum",
          journal: article?.source || "Noma'lum jurnal",
          year: article?.pubdate?.split(" ")[0] || "Noma'lum",
          url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
        }
      })

      setPubMedResults(articles)
    } catch (error) {
      toast.error("PubMed qidiruvida xatolik")
    } finally {
      setSearching(false)
    }
  }

  function exportReport() {
    const reportData = {
      symptoms: symptomsData,
      labTrends: labTrends,
      generatedAt: new Date().toISOString(),
    }

    const blob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `shifonur-report-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    URL.revokeObjectURL(url)

    toast.success("Hisobot yuklandi!")
  }

  const patientStats = {
    total: 150,
    thisMonth: 23,
    consultations: 312,
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Tadqiqot va Statistika</h2>
          <p className="text-muted-foreground">
            Ilmiy maqolalar, statistika va tahlillar
          </p>
        </div>
        <Button onClick={exportReport}>
          <Download className="h-4 w-4 mr-2" />
          Hisobot yuklash
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="p-3 bg-blue-100 rounded-full">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Jami bemorlar</p>
              <p className="text-2xl font-bold">{patientStats.total}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="p-3 bg-green-100 rounded-full">
              <TrendingUp className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Bu oy</p>
              <p className="text-2xl font-bold">+{patientStats.thisMonth}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="p-3 bg-purple-100 rounded-full">
              <Activity className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Konsultatsiyalar</p>
              <p className="text-2xl font-bold">{patientStats.consultations}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Eng ko&apos;p uchraydigan simptomlar</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={symptomsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8884d8">
                  {symptomsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lab natijalar trendi (30 kun)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={labTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="avg_value"
                  stroke="#82ca9d"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* PubMed Search */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            PubMed Ilmiy Maqolalar
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-4">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ilmiy maqolalarni qidirish..."
              onKeyDown={(e) => e.key === "Enter" && searchPubMed()}
            />
            <Button onClick={searchPubMed} disabled={searching}>
              {searching ? "Qidirilmoqda..." : "Qidirish"}
            </Button>
          </div>

          {pubMedResults.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-medium">Topilgan maqolalar:</h4>
              {pubMedResults.map((article, i) => (
                <div
                  key={i}
                  className="p-4 border rounded-lg hover:bg-muted/50"
                >
                  <h5 className="font-medium text-blue-600">{article.title}</h5>
                  <p className="text-sm text-muted-foreground">
                    {article.authors} • {article.journal} • {article.year}
                  </p>
                  <Button
                    variant="link"
                    size="sm"
                    className="mt-2"
                    asChild
                  >
                    <a href={article.url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-3 w-3 mr-1" />
                      O&apos;qish
                    </a>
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
