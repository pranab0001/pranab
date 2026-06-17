'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, ShoppingCart } from 'lucide-react'
import Link from 'next/link'

export default function NewSalePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [clients, setClients] = useState<any[]>([])
  const [availableCopies, setAvailableCopies] = useState<any[]>([])
  const [selectedCopy, setSelectedCopy] = useState<any>(null)

  const [formData, setFormData] = useState({
    buyerId: '',
    printCopyId: '',
    artworkId: '',
    editionId: '',
    listPrice: 0,
    discountAmount: 0,
    finalPrice: 0,
    amountPaid: 0,
    paymentMethod: 'Cash',
    invoiceNumber: '',
    soldDate: new Date().toISOString().split('T')[0],
    notes: '',
  })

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
        listPrice: selectedCopy.listPrice,
        finalPrice: selectedCopy.listPrice,
      }))
    }
  }, [selectedCopy])

  useEffect(() => {
    const final = formData.listPrice - formData.discountAmount
    setFormData(prev => ({ ...prev, finalPrice: final }))
  }, [formData.listPrice, formData.discountAmount])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        router.push('/sales')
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
        <Link href="/sales">
          <Button variant="ghost" size="sm" icon={ArrowLeft}>Back</Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Record New Sale</h1>
          <p className="text-gray-500">Sell an available print copy to a client</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Sale Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Step 1: Select Print Copy */}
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
              {availableCopies.length === 0 && (
                <p className="text-sm text-red-600 mt-1">No available copies. Add artwork first.</p>
              )}
            </div>

            {/* Step 2: Select Buyer */}
            <div>
              <label className={labelClass}>Buyer *</label>
              <select
                required
                value={formData.buyerId}
                onChange={e => setFormData({...formData, buyerId: e.target.value})}
                className={inputClass}
              >
                <option value="">Select a client...</option>
                {clients.map(client => (
                  <option key={client.id} value={client.id}>
                    {client.name} ({client.collectorType})
                  </option>
                ))}
              </select>
              {clients.length === 0 && (
                <p className="text-sm text-red-600 mt-1">
                  No clients found. <Link href="/clients/new" className="underline">Add a client first</Link>.
                </p>
              )}
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>List Price (NPR)</label>
                <input
                  type="number"
                  readOnly
                  value={formData.listPrice}
                  className={`${inputClass} bg-gray-50`}
                />
              </div>
              <div>
                <label className={labelClass}>Discount (NPR)</label>
                <input
                  type="number"
                  min={0}
                  max={formData.listPrice}
                  value={formData.discountAmount}
                  onChange={e => setFormData({...formData, discountAmount: parseFloat(e.target.value) || 0})}
                  className={inputClass}
                  placeholder="0"
                />
              </div>
              <div>
                <label className={labelClass}>Final Price (NPR)</label>
                <input
                  type="number"
                  readOnly
                  value={formData.finalPrice}
                  className={`${inputClass} bg-gray-50 font-medium`}
                />
              </div>
            </div>

            {/* Payment */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Amount Paid (NPR)</label>
                <input
                  type="number"
                  required
                  min={0}
                  max={formData.finalPrice}
                  value={formData.amountPaid}
                  onChange={e => setFormData({...formData, amountPaid: parseFloat(e.target.value) || 0})}
                  className={inputClass}
                  placeholder="0"
                />
              </div>
              <div>
                <label className={labelClass}>Payment Method</label>
                <select
                  value={formData.paymentMethod}
                  onChange={e => setFormData({...formData, paymentMethod: e.target.value})}
                  className={inputClass}
                >
                  <option>Cash</option>
                  <option>Bank Transfer</option>
                  <option>Credit Card</option>
                  <option>Check</option>
                  <option>Online Payment</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Invoice Number</label>
                <input
                  type="text"
                  value={formData.invoiceNumber}
                  onChange={e => setFormData({...formData, invoiceNumber: e.target.value})}
                  className={inputClass}
                  placeholder="INV-2024-XXX"
                />
              </div>
            </div>

            {/* Payment Status Preview */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Payment Status</p>
                  <p className={`text-lg font-bold ${
                    formData.amountPaid >= formData.finalPrice ? 'text-emerald-600' :
                    formData.amountPaid > 0 ? 'text-amber-600' :
                    'text-red-600'
                  }`}>
                    {formData.amountPaid >= formData.finalPrice ? 'PAID' :
                     formData.amountPaid > 0 ? 'PARTIAL' : 'UNPAID'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Amount Due</p>
                  <p className="text-lg font-bold text-red-600">
                    NPR {(formData.finalPrice - formData.amountPaid).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Sale Date</label>
                <input
                  type="date"
                  required
                  value={formData.soldDate}
                  onChange={e => setFormData({...formData, soldDate: e.target.value})}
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

            <div className="pt-4 border-t border-gray-100 flex gap-3">
              <Button type="submit" isLoading={loading} icon={ShoppingCart}>
                Record Sale
              </Button>
              <Link href="/sales">
                <Button variant="outline" type="button">Cancel</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
