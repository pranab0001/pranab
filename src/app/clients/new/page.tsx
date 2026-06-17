'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, UserPlus } from 'lucide-react'
import Link from 'next/link'

export default function NewClientPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
    address: '',
    collectorType: 'Individual',
    notes: '',
  })

  const collectorTypes = ['Individual', 'Corporate', 'Gallery', 'Sponsor', 'Friend', 'Family']

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        router.push('/clients')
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
        <Link href="/clients">
          <Button variant="ghost" size="sm" icon={ArrowLeft}>Back</Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Add New Client</h1>
          <p className="text-gray-500">Add a new collector or buyer</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Client Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Name *</label>
                <input type="text" required value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className={inputClass} placeholder="Full name" />
              </div>
              <div>
                <label className={labelClass}>Collector Type</label>
                <select value={formData.collectorType}
                  onChange={e => setFormData({...formData, collectorType: e.target.value})}
                  className={inputClass}>
                  {collectorTypes.map(t => <option key={t} value={t}>{t}</option>)}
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
                  className={inputClass} placeholder="Company name (optional)" />
              </div>
              <div>
                <label className={labelClass}>Address</label>
                <input type="text" value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                  className={inputClass} placeholder="Full address" />
              </div>
            </div>

            <div>
              <label className={labelClass}>Notes</label>
              <textarea rows={2} value={formData.notes}
                onChange={e => setFormData({...formData, notes: e.target.value})}
                className={inputClass} placeholder="Internal notes..." />
            </div>

            <div className="pt-4 border-t border-gray-100 flex gap-3">
              <Button type="submit" isLoading={loading} icon={UserPlus}>
                Add Client
              </Button>
              <Link href="/clients">
                <Button variant="outline" type="button">Cancel</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
