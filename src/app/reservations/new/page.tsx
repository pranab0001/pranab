'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Calendar } from 'lucide-react'
import Link from 'next/link'

export default function NewReservationPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [availableCopies, setAvailableCopies] = useState<any[]>([])

  const [formData, setFormData] = useState({
    printCopyId: '',
    reservedBy: '',
    reservationDate: new Date().toISOString().split('T')[0],
    expectedPaymentDate: '',
    expiryDate: '',
    notes: '',
  })

  useEffect(() => {
    fetch('/api/copies?status=Available').then(r => r.json()).then(setAvailableCopies)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        router.push('/reservations')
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
        <Link href="/reservations">
          <Button variant="ghost" size="sm" icon={ArrowLeft}>Back</Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">New Reservation</h1>
          <p className="text-gray-500">Reserve a print copy for a potential buyer</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Reservation Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className={labelClass}>Select Print Copy *</label>
              <select required value={formData.printCopyId}
                onChange={e => setFormData({...formData, printCopyId: e.target.value})}
                className={inputClass}>
                <option value="">Choose an available copy...</option>
                {availableCopies.map(copy => (
                  <option key={copy.id} value={copy.id}>
                    {copy.artworkTitle} — {copy.printNumber} (NPR {copy.listPrice.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Reserved By *</label>
              <input type="text" required value={formData.reservedBy}
                onChange={e => setFormData({...formData, reservedBy: e.target.value})}
                className={inputClass} placeholder="Name of person reserving" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Reservation Date *</label>
                <input type="date" required value={formData.reservationDate}
                  onChange={e => setFormData({...formData, reservationDate: e.target.value})}
                  className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Expected Payment Date</label>
                <input type="date" value={formData.expectedPaymentDate}
                  onChange={e => setFormData({...formData, expectedPaymentDate: e.target.value})}
                  className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Expiry Date *</label>
                <input type="date" required value={formData.expiryDate}
                  onChange={e => setFormData({...formData, expiryDate: e.target.value})}
                  className={inputClass} />
              </div>
            </div>

            <div>
              <label className={labelClass}>Notes</label>
              <textarea rows={2} value={formData.notes}
                onChange={e => setFormData({...formData, notes: e.target.value})}
                className={inputClass} placeholder="Reservation notes..." />
            </div>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-700">
                <strong>Note:</strong> Reserved copies cannot be sold or gifted to others until 
                this reservation is cancelled or converted to a sale.
              </p>
            </div>

            <div className="pt-4 border-t border-gray-100 flex gap-3">
              <Button type="submit" isLoading={loading} icon={Calendar}>
                Create Reservation
              </Button>
              <Link href="/reservations">
                <Button variant="outline" type="button">Cancel</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
