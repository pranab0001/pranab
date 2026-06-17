'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { formatCurrency, formatDate } from '@/lib/utils'
import { exportToExcel, exportToCSV } from '@/lib/export'
import type { PrintCopyWithDetails } from '@/types'
import {
  Search,
  Filter,
  Download,
  FileSpreadsheet,
  FileText,
  ShoppingCart,
  Gift,
  Calendar,
  CreditCard,
  Tag,
  CheckCircle2,
} from 'lucide-react'

const statusFilters = ['All', 'Available', 'Reserved', 'Sold', 'Gifted', 'Damaged']
const paymentFilters = ['All', 'Paid', 'Unpaid', 'Partial', 'Not Applicable']

export default function CopiesPage() {
  const [copies, setCopies] = useState<PrintCopyWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [paymentFilter, setPaymentFilter] = useState('All')

  useEffect(() => {
    fetch('/api/copies')
      .then(res => res.json())
      .then(data => {
        setCopies(data)
        setLoading(false)
      })
  }, [])

  const filtered = copies.filter(c => {
    const matchSearch = 
      c.artworkTitle.toLowerCase().includes(search.toLowerCase()) ||
      c.printNumber.toLowerCase().includes(search.toLowerCase()) ||
      (c.buyerName && c.buyerName.toLowerCase().includes(search.toLowerCase()))
    const matchStatus = statusFilter === 'All' || c.status === statusFilter
    const matchPayment = paymentFilter === 'All' || c.paymentStatus === paymentFilter
    return matchSearch && matchStatus && matchPayment
  })

  const handleExportExcel = () => {
    const data = filtered.map(c => ({
      'Print No.': c.printNumber,
      'Artwork': c.artworkTitle,
      'Copy Type': c.copyType,
      'Client': c.buyerName || c.reservedBy || '-',
      'List Price': c.listPrice,
      'Discount': c.discountAmount,
      'Final Price': c.finalPrice,
      'Amount Paid': c.amountPaid,
      'Amount Due': c.amountDue,
      'Status': c.displayStatus,
      'Payment': c.paymentStatus,
      'Invoice': c.invoiceNumber || '-',
      'Certificate': c.certificateNumber || '-',
    }))
    exportToExcel(data, `print_copies_${new Date().toISOString().split('T')[0]}`, 'Print Copies')
  }

  const handleExportCSV = () => {
    const data = filtered.map(c => ({
      'Print No.': c.printNumber,
      'Artwork': c.artworkTitle,
      'Copy Type': c.copyType,
      'Client': c.buyerName || c.reservedBy || '-',
      'List Price': c.listPrice,
      'Discount': c.discountAmount,
      'Final Price': c.finalPrice,
      'Amount Paid': c.amountPaid,
      'Amount Due': c.amountDue,
      'Status': c.displayStatus,
      'Payment': c.paymentStatus,
      'Invoice': c.invoiceNumber || '-',
      'Certificate': c.certificateNumber || '-',
    }))
    exportToCSV(data, `print_copies_${new Date().toISOString().split('T')[0]}`)
  }

  const quickAction = async (copyId: string, action: string) => {
    const res = await fetch('/api/copies', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: copyId, action }),
    })
    if (res.ok) {
      // Refresh data
      fetch('/api/copies').then(r => r.json()).then(setCopies)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Print Copy Tracker</h1>
          <p className="text-gray-500 mt-1">
            {copies.length} total copies · 
            {copies.filter(c => c.status === 'Available').length} available · 
            {copies.filter(c => c.status === 'Sold').length} sold · 
            {copies.filter(c => c.status === 'Gifted').length} gifted · 
            {copies.filter(c => c.status === 'Reserved').length} reserved
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={handleExportExcel}>
            Excel
          </Button>
          <Button variant="outline" size="sm" icon={FileText} onClick={handleExportCSV}>
            CSV
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[300px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search artwork, print number, or client..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
          >
            {statusFilters.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select
            value={paymentFilter}
            onChange={e => setPaymentFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
          >
            {paymentFilters.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Status Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: 'Available', count: copies.filter(c => c.status === 'Available').length, color: 'bg-green-50 text-green-700' },
          { label: 'Reserved', count: copies.filter(c => c.status === 'Reserved').length, color: 'bg-blue-50 text-blue-700' },
          { label: 'Sold Paid', count: copies.filter(c => c.displayStatus === 'SOLD — PAID').length, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Sold Unpaid', count: copies.filter(c => c.displayStatus === 'SOLD — UNPAID').length, color: 'bg-red-50 text-red-700' },
          { label: 'Sold Partial', count: copies.filter(c => c.displayStatus === 'SOLD — PARTIAL').length, color: 'bg-amber-50 text-amber-700' },
          { label: 'Gifted', count: copies.filter(c => c.status === 'Gifted').length, color: 'bg-purple-50 text-purple-700' },
          { label: 'Discounted', count: copies.filter(c => c.discountAmount > 0).length, color: 'bg-orange-50 text-orange-700' },
          { label: 'Damaged', count: copies.filter(c => c.status === 'Damaged').length, color: 'bg-gray-50 text-gray-700' },
        ].map(stat => (
          <Card key={stat.label} className={`${stat.color} border-0`}>
            <CardContent className="p-3 text-center">
              <p className="text-2xl font-bold">{stat.count}</p>
              <p className="text-xs font-medium">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Print Copy Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Print Copies</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Print No.</TableHead>
                <TableHead>Artwork</TableHead>
                <TableHead>Client</TableHead>
                <TableHead className="text-right">List Price</TableHead>
                <TableHead className="text-right">Discount</TableHead>
                <TableHead className="text-right">Final Price</TableHead>
                <TableHead className="text-right">Paid</TableHead>
                <TableHead className="text-right">Due</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(copy => (
                <TableRow key={copy.id}>
                  <TableCell>
                    <span className="font-mono font-medium">{copy.printNumber}</span>
                    <p className="text-xs text-gray-500">{copy.copyType}</p>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-gray-900">{copy.artworkTitle}</p>
                  </TableCell>
                  <TableCell>
                    {copy.buyerName || copy.reservedBy || (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(copy.listPrice)}</TableCell>
                  <TableCell className="text-right">
                    {copy.discountAmount > 0 ? (
                      <span className="text-orange-600">-{formatCurrency(copy.discountAmount)}</span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(copy.finalPrice)}</TableCell>
                  <TableCell className="text-right text-emerald-600">{formatCurrency(copy.amountPaid)}</TableCell>
                  <TableCell className="text-right text-red-600">{formatCurrency(copy.amountDue)}</TableCell>
                  <TableCell>
                    <StatusBadge status={copy.displayStatus} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={copy.paymentStatus} />
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {copy.status === 'Available' && (
                        <>
                          <Button variant="ghost" size="sm" className="px-2" title="Mark as Sold" onClick={() => quickAction(copy.id, 'sold')}>
                            <ShoppingCart className="w-4 h-4 text-emerald-600" />
                          </Button>
                          <Button variant="ghost" size="sm" className="px-2" title="Mark as Gifted" onClick={() => quickAction(copy.id, 'gift')}>
                            <Gift className="w-4 h-4 text-purple-600" />
                          </Button>
                          <Button variant="ghost" size="sm" className="px-2" title="Reserve" onClick={() => quickAction(copy.id, 'reserve')}>
                            <Calendar className="w-4 h-4 text-blue-600" />
                          </Button>
                        </>
                      )}
                      {copy.status === 'Sold' && copy.paymentStatus !== 'Paid' && (
                        <Button variant="ghost" size="sm" className="px-2" title="Add Payment" onClick={() => quickAction(copy.id, 'payment')}>
                          <CreditCard className="w-4 h-4 text-emerald-600" />
                        </Button>
                      )}
                      {copy.status === 'Available' && (
                        <Button variant="ghost" size="sm" className="px-2" title="Add Discount" onClick={() => quickAction(copy.id, 'discount')}>
                          <Tag className="w-4 h-4 text-orange-600" />
                        </Button>
                      )}
                      {copy.status === 'Reserved' && (
                        <Button variant="ghost" size="sm" className="px-2" title="Convert to Sale" onClick={() => quickAction(copy.id, 'convert')}>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p>No print copies match your filters</p>
        </div>
      )}
    </div>
  )
}
