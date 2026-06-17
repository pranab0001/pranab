'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { formatCurrency, formatDate } from '@/lib/utils'
import { exportToExcel, exportToCSV } from '@/lib/export'
import {
  Search,
  FileSpreadsheet,
  FileText,
  CreditCard,
  TrendingUp,
} from 'lucide-react'

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/payments')
      .then(res => res.json())
      .then(data => {
        setPayments(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = payments.filter(p =>
    p.buyerName.toLowerCase().includes(search.toLowerCase()) ||
    p.artworkTitle.toLowerCase().includes(search.toLowerCase())
  )

  const totalPayments = filtered.reduce((sum, p) => sum + p.amount, 0)

  const handleExportExcel = () => {
    const data = filtered.map(p => ({
      'Date': formatDate(p.paymentDate),
      'Buyer': p.buyerName,
      'Artwork': p.artworkTitle,
      'Print No.': p.printNumber,
      'Amount': p.amount,
      'Method': p.paymentMethod,
      'Notes': p.notes || '-',
    }))
    exportToExcel(data, `payments_${new Date().toISOString().split('T')[0]}`, 'Payments')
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
          <p className="text-gray-500 mt-1">{payments.length} payments · Total: {formatCurrency(totalPayments)}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={handleExportExcel}>
            Excel
          </Button>
          <Button variant="outline" size="sm" icon={FileText} onClick={() => exportToCSV(filtered.map(p => ({
            'Date': formatDate(p.paymentDate),
            'Buyer': p.buyerName,
            'Artwork': p.artworkTitle,
            'Amount': p.amount,
            'Method': p.paymentMethod,
          })), `payments_${new Date().toISOString().split('T')[0]}`)}>
            CSV
          </Button>
        </div>
      </div>

      <Card className="bg-emerald-50 border-emerald-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <p className="text-sm text-emerald-700">Total Payments Received</p>
          </div>
          <p className="text-2xl font-bold text-emerald-900">{formatCurrency(totalPayments)}</p>
        </CardContent>
      </Card>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search payments..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Artwork</TableHead>
                <TableHead>Print No.</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Method</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(payment => (
                <TableRow key={payment.id}>
                  <TableCell>{formatDate(payment.paymentDate)}</TableCell>
                  <TableCell className="font-medium">{payment.buyerName}</TableCell>
                  <TableCell>{payment.artworkTitle}</TableCell>
                  <TableCell className="font-mono">{payment.printNumber}</TableCell>
                  <TableCell className="text-right text-emerald-600 font-medium">{formatCurrency(payment.amount)}</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1">
                      <CreditCard className="w-4 h-4 text-gray-400" />
                      {payment.paymentMethod}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
