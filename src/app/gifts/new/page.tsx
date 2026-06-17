'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Gift } from 'lucide-react'
import Link from 'next/link'

export default function NewGiftPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [clients, setClients] = useState<any[]>([])
  const [availableCopies, setAvailableCopies] = useState<any[]>([])
  const [selectedCopy, setSelectedCopy] = useState<any>(null)

  const [formData, setFormData] = useState({
    recipientId: '',
    printCopyId: '',
    artworkId: '',
    editionId: '',
    reason: 'Artist Gift',
    estimatedValue: 0,
    giftDate: new Date().toISOString().split('T')[0],
    notes: '',
  })

  const giftReasons = [
    'Sponsor Gift',
    'Collector Relationship',
    'Artist Gift',
    'Family Gift',
    'PR Gift',
    'Event Gift',
    'Corporate Relationship',
  ]

  useEffect(() => {
    fetch('/api/clients').then(r => r.json()).then(setClients)
    fetch('/api/copies?status=Available').then(r => r.json()).then(setAvailableCopies)
  }, [])

  useEffect(() => {
    if (selectedCopy) {
      setFormData(prev => ({
        ...prev,
        artworkId: selectedCopy.artworkId,
        editionId: selectedCopy.editionId || '',
        estimatedValue: selectedCopy.listPrice,
      }))
    }
  }, [selectedCopy])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/gifts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        router.push('/gifts')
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
        <Link href="/gifts">
          <Button variant="ghost" size="sm" icon={ArrowLeft}>Back</Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Record Gift</h1>
          <p className="text-gray-500">Gift a print copy to a recipient</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Gift Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className={labelClass}>Select Print Copy *</label>
              <select
                required
                value={formData.printCopyId}
                onChange={e => {
                  const copy = availableCopies.find(c => c.id === e.target.value)
                  setSelectedCopy(copy)
                  setFormData({...formData, printCopyId: e.target.value})
                }}
                className={inputClass}
              >
                <option value="">Choose an available copy...</option>
                {availableCopies.map(copy => (
                  <option key={copy.id} value={copy.id}>
                    {copy.artworkTitle} — {copy.printNumber} (NPR {copy.listPrice.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Recipient *</label>
              <select
                required
                value={formData.recipientId}
                onChange={e => setFormData({...formData, recipientId: e.target.value})}
                className={inputClass}
              >
                <option value="">Select a recipient...</option>
                {clients.map(client => (
                  <option key={client.id} value={client.id}>
                    {client.name} ({client.collectorType})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Gift Reason *</label>
                <select
                  required
                  value={formData.reason}
                  onChange={e => setFormData({...formData, reason: e.target.value})}
                  className={inputClass}
                >
                  {giftReasons.map(reason => (
                    <option key={reason} value={reason}>{reason}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Estimated Value (NPR)</label>
                <input
                  type="number"
                  min={0}
                  value={formData.estimatedValue}
                  onChange={e => setFormData({...formData, estimatedValue: parseFloat(e.target.value) || 0})}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Gift Date</label>
                <input
                  type="date"
                  required
                  value={formData.giftDate}
                  onChange={e => setFormData({...formData, giftDate: e.target.value})}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Notes</label>
                <input
                  type="text"
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  className={inputClass}
                  placeholder="Optional notes..."
                />
              </div>
            </div>

            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <p className="text-sm text-purple-700">
                <strong>Note:</strong> Gifted artworks reduce inventory but do not count as revenue. 
                The estimated value is for tracking purposes only.
              </p>
            </div>

            <div className="pt-4 border-t border-gray-100 flex gap-3">
              <Button type="submit" isLoading={loading} icon={Gift}>
                Record Gift
              </Button>
              <Link href="/gifts">
                <Button variant="outline" type="button">Cancel</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
