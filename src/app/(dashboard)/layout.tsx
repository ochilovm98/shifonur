import Link from 'next/link'
import { LogoutButton } from '@/components/layout/LogoutButton'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r border-border p-6">
        <div className="mb-8">
          <h2 className="text-xl font-bold">SHIFONUR</h2>
          <p className="text-sm text-muted-foreground">Dr. Ma&apos;ruf</p>
        </div>
        
        <nav className="space-y-2">
          <Link
            href="/patients"
            className="block px-3 py-2 rounded-md hover:bg-accent text-sm"
          >
            Bemorlar
          </Link>
          <Link
            href="/consultations"
            className="block px-3 py-2 rounded-md hover:bg-accent text-sm"
          >
            Konsultatsiyalar
          </Link>
          <Link
            href="/diagnosis"
            className="block px-3 py-2 rounded-md hover:bg-accent text-sm"
          >
            Diagnostika
          </Link>
          <Link
            href="/research"
            className="block px-3 py-2 rounded-md hover:bg-accent text-sm"
          >
            Tadqiqot
          </Link>
        </nav>
      </aside>
      
      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-card">
          <h1 className="font-semibold">Dashboard</h1>
          <LogoutButton />
        </header>
        
        {/* Page content */}
        <main className="flex-1 p-6 bg-background">
          {children}
        </main>
      </div>
    </div>
  )
}
