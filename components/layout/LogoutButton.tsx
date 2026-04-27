"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"

export function LogoutButton() {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      toast.success("Tizimdan chiqildi")
      router.push("/login")
      router.refresh()
    } catch (error) {
      toast.error("Chiqishda xatolik yuz berdi")
    }
  }

  return (
    <Button variant="ghost" size="sm" onClick={handleLogout}>
      Chiqish
    </Button>
  )
}
