import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-4">SHIFONUR</h1>
      <p className="text-xl text-muted-foreground mb-8">
        Dr. Ma&apos;ruf uchun intellektual tibbiy yordamchi
      </p>
      <Link 
        href="/login" 
        className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
      >
        Tizimga kirish
      </Link>
    </main>
  )
}
