'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Award } from 'lucide-react'
import Link from 'next/link'

export default function NewCertificatePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [soldCopies, setSoldCopies] = useState<any[]>([])

  const [formData, setFormData] = useState({
    certificateNumber: '',
    artworkId: '',
    printCopyId: '',
    ownerName: '',
    ownerEmail: '',
    artworkTitle: '',
    artistName: '',
    printNumber: '',
    editionSize: 0,
    medium: '',
    issueDate: new Date().toISOString().split('T')[0],
    notes: '',
  })

  useEffect(() => {
    fetch('/api/copies?status=Sold').then(r => r.json()).then(setSoldCopies)
  }, [])

  useEffect(() => {
    if (formData.printCopyId) {
      const copy = soldCopies.find(c => c.id === formData.printCopyId)
      if (copy) {
        setFormData(prev => ({
          ...prev,
          artworkId: copy.artworkId,
          artworkTitle: copy.artworkTitle,
          printNumber: copy.printNumber,
          ownerName: copy.buyerName || '',
        }))
      }
    }
  }, [formData.printCopyId, soldCopies])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        router.push('/certificates')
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
        <Link href="/certificates">
          <Button variant="ghost" size="sm" icon={ArrowLeft}>Back</Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Issue Certificate</h1>
          <p className="text-gray-500">Create an authenticity certificate</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Certificate Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Certificate Number *</label>
                <input type="text" required value={formData.certificateNumber}
                  onChange={e => setFormData({...formData, certificateNumber: e.target.value})}
                  className={inputClass} placeholder="CERT-2024-XXX" />
              </div>
              <div>
                <label className={labelClass}>Select Sold Copy *</label>
                <select required value={formData.printCopyId}
                  onChange={e => setFormData({...formData, printCopyId: e.target.value})}
                  className={inputClass}>
                  <option value="">Choose a sold copy...</option>
                  {soldCopies.map(copy => (
                    <option key={copy.id} value={copy.id}>
                      {copy.artworkTitle} — {copy.printNumber} ({copy.buyerName})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Owner Name *</label>
                <input type="text" required value={formData.ownerName}
                  onChange={e => setFormData({...formData, ownerName: e.target.value})}
                  className={inputClass} placeholder="Owner name" />
              </div>
              <div>
                <label className={labelClass}>Owner Email</label>
                <input type="email" value={formData.ownerEmail}
                  onChange={e => setFormData({...formData, ownerEmail: e.target.value})}
                  className={inputClass} placeholder="email@example.com" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Artwork Title</label>
                <input type="text" readOnly value={formData.artworkTitle}
                  className={`${inputClass} bg-gray-50`} />
              </div>
              <div>
                <label className={labelClass}>Artist Name</label>
                <input type="text" value={formData.artistName}
                  onChange={e => setFormData({...formData, artistName: e.target.value})}
                  className={inputClass} placeholder="Artist name" />
              </div>
              <div>
                <label className={labelClass}>Print Number</label>
                <input type="text" readOnly value={formData.printNumber}
                  className={`${inputClass} bg-gray-50 font-mono`} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Edition Size</label>
                <input type="number" min={1}
                  value={formData.editionSize}
                  onChange={e => setFormData({...formData, editionSize: parseInt(e.target.value) || 0})}
                  className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Medium</label>
                <input type="text" value={formData.medium}
                  onChange={e => setFormData({...formData, medium: e.target.value})}
                  className={inputClass} placeholder="e.g., Archival Ink on Hahnemühle Paper" />
              </div>
            </div>

            <div>
              <label className={labelClass}>Issue Date</label>
              <input type="date" required value={formData.issueDate}
                onChange={e => setFormData({...formData, issueDate: e.target.value})}
                className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Notes</label>
              <textarea rows={2} value={formData.notes}
                onChange={e => setFormData({...formData, notes: e.target.value})}
                className={inputClass} placeholder="Optional notes..." />
            </div>

            <div className="pt-4 border-t border-gray-100 flex gap-3">
              <Button type="submit" isLoading={loading} icon={Award}>
                Issue Certificate
              </Button>
              <Link href="/certificates">
                <Button variant="outline" type="button">Cancel</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
