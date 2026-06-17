'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, UserPlus } from 'lucide-react'
import Link from 'next/link'

export default function NewLeadPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [artworks, setArtworks] = useState<any[]>([])

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
    source: 'Referral',
    interestedArtworkId: '',
    interestedPrintNumber: '',
    budget: 0,
    followUpDate: '',
    status: 'New',
    notes: '',
  })

  const sources = ['Referral', 'Instagram', 'Facebook', 'Website', 'Art Fair', 'Gallery Visit', 'Email', 'Other']
  const statuses = ['New', 'Contacted', 'Interested', 'Negotiating', 'Won', 'Lost']

  useEffect(() => {
    fetch('/api/artworks').then(r => r.json()).then(setArtworks)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        router.push('/leads')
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
        <Link href="/leads">
          <Button variant="ghost" size="sm" icon={ArrowLeft}>Back</Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add New Lead</h1>
          <p className="text-gray-500">Track a potential buyer</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Lead Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Name *</label>
                <input type="text" required value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className={inputClass} placeholder="Lead name" />
              </div>
              <div>
                <label className={labelClass}>Source</label>
                <select value={formData.source}
                  onChange={e => setFormData({...formData, source: e.target.value})}
                  className={inputClass}>
                  {sources.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Phone</label>
                <input type="tel" value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  className={inputClass} placeholder="+977-XXXX-XXXXXX" />
              </div>
              <div>
                <label className={labelClass}>Email</label>
                <input type="email" value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  className={inputClass} placeholder="email@example.com" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Company</label>
                <input type="text" value={formData.company}
                  onChange={e => setFormData({...formData, company: e.target.value})}
                  className={inputClass} placeholder="Company (optional)" />
              </div>
              <div>
                <label className={labelClass}>Interested Artwork</label>
                <select value={formData.interestedArtworkId}
                  onChange={e => setFormData({...formData, interestedArtworkId: e.target.value})}
                  className={inputClass}>
                  <option value="">Select artwork...</option>
                  {artworks.map(a => (
                    <option key={a.id} value={a.id}>{a.title} ({a.artworkCode})</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Print Number</label>
                <input type="text" value={formData.interestedPrintNumber}
                  onChange={e => setFormData({...formData, interestedPrintNumber: e.target.value})}
                  className={inputClass} placeholder="e.g., 5/50" />
              </div>
              <div>
                <label className={labelClass}>Budget (NPR)</label>
                <input type="number" min={0}
                  value={formData.budget}
                  onChange={e => setFormData({...formData, budget: parseFloat(e.target.value) || 0})}
                  className={inputClass} placeholder="0" />
              </div>
              <div>
                <label className={labelClass}>Follow-up Date</label>
                <input type="date"
                  value={formData.followUpDate}
                  onChange={e => setFormData({...formData, followUpDate: e.target.value})}
                  className={inputClass} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Status</label>
                <select value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value})}
                  className={inputClass}>
                  {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Notes</label>
                <input type="text" value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  className={inputClass} placeholder="Notes..." />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex gap-3">
              <Button type="submit" isLoading={loading} icon={UserPlus}>
                Add Lead
              </Button>
              <Link href="/leads">
                <Button variant="outline" type="button">Cancel</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
