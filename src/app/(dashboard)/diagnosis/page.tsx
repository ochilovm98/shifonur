export default function DiagnosisPage() {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">AI Diagnostika</h2>
      
      <div className="bg-card rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold mb-4">Yangi tahlil</h3>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium block mb-2">Bemor</label>
            <select className="w-full px-3 py-2 border rounded-md bg-background">
              <option>Bemorni tanlang...</option>
            </select>
          </div>
          
          <div>
            <label className="text-sm font-medium block mb-2">Shikoyatlar</label>
            <textarea
              rows={4}
              className="w-full px-3 py-2 border rounded-md bg-background"
              placeholder="Bemorning shikoyatlarini yozing..."
            />
          </div>
          
          <div>
            <label className="text-sm font-medium block mb-2">Anamnez</label>
            <textarea
              rows={3}
              className="w-full px-3 py-2 border rounded-md bg-background"
              placeholder="Kasallik tarixi..."
            />
          </div>
          
          <button
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
            disabled
          >
            Tahlil qilish (keyinchalik ishga tushiriladi)
          </button>
        </div>
      </div>
    </div>
  )
}
