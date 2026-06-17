'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft, FileText } from 'lucide-react'
import Link from 'next/link'

export default function NewInvoicePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [sales, setSales] = useState<any[]>([])

  const [formData, setFormData] = useState({
    invoiceNumber: '',
    saleId: '',
    buyerName: '',
    buyerEmail: '',
    buyerAddress: '',
    artworkTitle: '',
    printNumber: '',
    listPrice: 0,
    discountAmount: 0,
    finalPrice: 0,
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    status: 'draft',
    notes: '',
  })

  useEffect(() => {
    fetch('/api/sales').then(r => r.json()).then(data => {
      setSales(data)
    })
  }, [])

  useEffect(() => {
    if (formData.saleId) {
      const sale = sales.find(s => s.id === formData.saleId)
      if (sale) {
        setFormData(prev => ({
          ...prev,
          buyerName: sale.buyerName,
          artworkTitle: sale.artworkTitle,
          printNumber: sale.printNumber,
          listPrice: sale.listPrice,
          discountAmount: sale.discountAmount,
          finalPrice: sale.finalPrice,
        }))
      }
    }
  }, [formData.saleId, sales])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        router.push('/invoices')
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
        <Link href="/invoices">
          <Button variant="ghost" size="sm" icon={ArrowLeft}>Back</Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Invoice</h1>
          <p className="text-gray-500">Generate an invoice for a sale</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Invoice Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Invoice Number *</label>
                <input type="text" required value={formData.invoiceNumber}
                  onChange={e => setFormData({...formData, invoiceNumber: e.target.value})}
                  className={inputClass} placeholder="INV-2024-XXX" />
              </div>
              <div>
                <label className={labelClass}>Link to Sale</label>
                <select value={formData.saleId}
                  onChange={e => setFormData({...formData, saleId: e.target.value})}
                  className={inputClass}>
                  <option value="">Select a sale...</option>
                  {sales.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.artworkTitle} — {s.buyerName} (NPR {s.finalPrice.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Buyer Name *</label>
                <input type="text" required value={formData.buyerName}
                  onChange={e => setFormData({...formData, buyerName: e.target.value})}
                  className={inputClass} placeholder="Buyer name" />
              </div>
              <div>
                <label className={labelClass}>Buyer Email</label>
                <input type="email" value={formData.buyerEmail}
                  onChange={e => setFormData({...formData, buyerEmail: e.target.value})}
                  className={inputClass} placeholder="email@example.com" />
              </div>
            </div>

            <div>
              <label className={labelClass}>Buyer Address</label>
              <input type="text" value={formData.buyerAddress}
                onChange={e => setFormData({...formData, buyerAddress: e.target.value})}
                className={inputClass} placeholder="Full address" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Artwork</label>
                <input type="text" readOnly value={formData.artworkTitle}
                  className={`${inputClass} bg-gray-50`} />
              </div>
              <div>
                <label className={labelClass}>Print No.</label>
                <input type="text" readOnly value={formData.printNumber}
                  className={`${inputClass} bg-gray-50 font-mono`} />
              </div>
              <div>
                <label className={labelClass}>List Price</label>
                <input type="number" readOnly value={formData.listPrice}
                  className={`${inputClass} bg-gray-50`} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelClass}>Discount</label>
                <input type="number" readOnly value={formData.discountAmount}
                  className={`${inputClass} bg-gray-50`} />
              </div>
              <div>
                <label className={labelClass}>Final Price</label>
                <input type="number" readOnly value={formData.finalPrice}
                  className={`${inputClass} bg-gray-50 font-medium`} />
              </div>
              <div>
                <label className={labelClass}>Status</label>
                <select value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value})}
                  className={inputClass}>
                  <option value="draft">Draft</option>
                  <option value="sent">Sent</option>
                  <option value="paid">Paid</option>
                  <option value="partial">Partial</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Issue Date</label>
                <input type="date" required value={formData.issueDate}
                  onChange={e => setFormData({...formData, issueDate: e.target.value})}
                  className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Due Date</label>
                <input type="date" value={formData.dueDate}
                  onChange={e => setFormData({...formData, dueDate: e.target.value})}
                  className={inputClass} />
              </div>
            </div>

            <div>
              <label className={labelClass}>Notes</label>
              <textarea rows={2} value={formData.notes}
                onChange={e => setFormData({...formData, notes: e.target.value})}
                className={inputClass} placeholder="Invoice notes..." />
            </div>

            <div className="pt-4 border-t border-gray-100 flex gap-3">
              <Button type="submit" isLoading={loading} icon={FileText}>
                Create Invoice
              </Button>
              <Link href="/invoices">
                <Button variant="outline" type="button">Cancel</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
