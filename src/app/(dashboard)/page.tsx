export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Xush kelibsiz, Dr. Ma&apos;ruf!</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 bg-card rounded-lg border border-border">
          <h3 className="text-lg font-semibold mb-2">Bemorlar</h3>
          <p className="text-3xl font-bold text-primary">0</p>
          <p className="text-sm text-muted-foreground">Jami ro&apos;yxatdan o&apos;tgan</p>
        </div>
        
        <div className="p-6 bg-card rounded-lg border border-border">
          <h3 className="text-lg font-semibold mb-2">Konsultatsiyalar</h3>
          <p className="text-3xl font-bold text-primary">0</p>
          <p className="text-sm text-muted-foreground">Shu haftada</p>
        </div>
        
        <div className="p-6 bg-card rounded-lg border border-border">
          <h3 className="text-lg font-semibold mb-2">AI Tahlillar</h3>
          <p className="text-3xl font-bold text-primary">0</p>
          <p className="text-sm text-muted-foreground">Bajarilgan</p>
        </div>
      </div>
      
      <div className="p-6 bg-card rounded-lg border border-border">
        <h3 className="text-lg font-semibold mb-4">So&apos;nggi faoliyat</h3>
        <p className="text-muted-foreground">Hozircha faoliyat yo&apos;q</p>
      </div>
    </div>
  )
}
