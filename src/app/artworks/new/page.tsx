'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Plus } from 'lucide-react'
import Link from 'next/link'

export default function NewArtworkPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    artistName: '',
    artworkCode: '',
    seriesName: '',
    year: new Date().getFullYear(),
    description: '',
    printType: 'Giclee Print',
    medium: '',
    paperType: '',
    canvasType: '',
    editionSize: 50,
    basePrice: 0,
    notes: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/artworks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          userId: 'default',
          editions: [{
            editionName: `${formData.title} - Standard Edition`,
            editionSize: formData.editionSize,
            printType: formData.printType,
            paperCanvasType: formData.paperType || formData.canvasType,
            basePrice: formData.basePrice,
          }],
        }),
      })

      if (res.ok) {
        router.push('/artworks')
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const inputClass = "w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
  const labelClass = "block text-sm font-medium text-gray-700 mb-1"

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-4">
        <Link href="/artworks">
          <Button variant="ghost" size="sm" icon={ArrowLeft}>Back</Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add New Artwork</h1>
          <p className="text-gray-500">Create artwork with auto-generated print copies</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Artwork Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Title *</label>
                <input type="text" required value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className={inputClass} placeholder="e.g., Kathmandu Window Series" />
              </div>
              <div>
                <label className={labelClass}>Artwork Code *</label>
                <input type="text" required value={formData.artworkCode}
                  onChange={e => setFormData({...formData, artworkCode: e.target.value})}
                  className={inputClass} placeholder="e.g., KWS-001" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Artist Name *</label>
                <input type="text" required value={formData.artistName}
                  onChange={e => setFormData({...formData, artistName: e.target.value})}
                  className={inputClass} placeholder="e.g., Ram Bahadur" />
              </div>
              <div>
                <label className={labelClass}>Series Name</label>
                <input type="text" value={formData.seriesName}
                  onChange={e => setFormData({...formData, seriesName: e.target.value})}
                  className={inputClass} placeholder="e.g., Kathmandu Urban" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Year</label>
                <input type="number" value={formData.year}
                  onChange={e => setFormData({...formData, year: parseInt(e.target.value)})}
                  className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Print Type *</label>
                <select value={formData.printType}
                  onChange={e => setFormData({...formData, printType: e.target.value})}
                  className={inputClass}>
                  <option>Giclee Print</option>
                  <option>Fine Art Print</option>
                  <option>Canvas Print</option>
                  <option>Screen Print</option>
                  <option>Lithograph</option>
                  <option>Etching</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Edition Size *</label>
                <input type="number" required min={1}
                  value={formData.editionSize}
                  onChange={e => setFormData({...formData, editionSize: parseInt(e.target.value)})}
                  className={inputClass} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Medium</label>
                <input type="text" value={formData.medium}
                  onChange={e => setFormData({...formData, medium: e.target.value})}
                  className={inputClass} placeholder="e.g., Archival Ink on Hahnemühle Paper" />
              </div>
              <div>
                <label className={labelClass}>Base Price (NPR) *</label>
                <input type="number" required min={0}
                  value={formData.basePrice}
                  onChange={e => setFormData({...formData, basePrice: parseFloat(e.target.value)})}
                  className={inputClass} placeholder="50000" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Paper Type</label>
                <input type="text" value={formData.paperType}
                  onChange={e => setFormData({...formData, paperType: e.target.value})}
                  className={inputClass} placeholder="e.g., Hahnemühle Photo Rag 308gsm" />
              </div>
              <div>
                <label className={labelClass}>Canvas Type</label>
                <input type="text" value={formData.canvasType}
                  onChange={e => setFormData({...formData, canvasType: e.target.value})}
                  className={inputClass} placeholder="e.g., Premium Cotton Canvas" />
              </div>
            </div>

            <div>
              <label className={labelClass}>Description</label>
              <textarea rows={3} value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                className={inputClass} placeholder="Describe the artwork..." />
            </div>

            <div>
              <label className={labelClass}>Notes</label>
              <textarea rows={2} value={formData.notes}
                onChange={e => setFormData({...formData, notes: e.target.value})}
                className={inputClass} placeholder="Internal notes..." />
            </div>

            <div className="pt-4 border-t border-gray-100 flex gap-3">
              <Button type="submit" isLoading={loading} icon={Plus}>
                Create Artwork & Generate Copies
              </Button>
              <Link href="/artworks">
                <Button variant="outline" type="button">Cancel</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
