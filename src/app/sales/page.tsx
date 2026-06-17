'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { formatCurrency, formatDate } from '@/lib/utils'
import { exportToExcel, exportToCSV } from '@/lib/export'
import type { SaleWithDetails } from '@/types'
import {
  Plus,
  Search,
  FileSpreadsheet,
  FileText,
  ShoppingCart,
  CreditCard,
  Truck,
} from 'lucide-react'
import Link from 'next/link'

export default function SalesPage() {
  const [sales, setSales] = useState<SaleWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/sales')
      .then(res => res.json())
      .then(data => {
        setSales(data)
        setLoading(false)
      })
  }, [])

  const filtered = sales.filter(s =>
    s.artworkTitle.toLowerCase().includes(search.toLowerCase()) ||
    s.buyerName.toLowerCase().includes(search.toLowerCase()) ||
    s.printNumber.toLowerCase().includes(search.toLowerCase())
  )

  const handleExportExcel = () => {
    const data = filtered.map(s => ({
      'Sale ID': s.id,
      'Date': formatDate(s.soldDate),
      'Buyer': s.buyerName,
      'Artwork': s.artworkTitle,
      'Print No.': s.printNumber,
      'List Price': s.listPrice,
      'Discount': s.discountAmount,
      'Final Price': s.finalPrice,
      'Amount Paid': s.amountPaid,
      'Amount Due': s.amountDue,
      'Payment Status': s.paymentStatus,
      'Payment Method': s.paymentMethod || '-',
      'Delivery': s.deliveryStatus,
      'Invoice': s.invoiceNumber || '-',
    }))
    exportToExcel(data, `sales_${new Date().toISOString().split('T')[0]}`, 'Sales')
  }

  const handleExportCSV = () => {
    const data = filtered.map(s => ({
      'Sale ID': s.id,
      'Date': formatDate(s.soldDate),
      'Buyer': s.buyerName,
      'Artwork': s.artworkTitle,
      'Print No.': s.printNumber,
      'List Price': s.listPrice,
      'Discount': s.discountAmount,
      'Final Price': s.finalPrice,
      'Amount Paid': s.amountPaid,
      'Amount Due': s.amountDue,
      'Payment Status': s.paymentStatus,
      'Payment Method': s.paymentMethod || '-',
      'Delivery': s.deliveryStatus,
      'Invoice': s.invoiceNumber || '-',
    }))
    exportToCSV(data, `sales_${new Date().toISOString().split('T')[0]}`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    )
  }

  const totalRevenue = filtered.reduce((sum, s) => sum + s.finalPrice, 0)
  const totalPaid = filtered.reduce((sum, s) => sum + s.amountPaid, 0)
  const totalDue = filtered.reduce((sum, s) => sum + s.amountDue, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sales</h1>
          <p className="text-gray-500 mt-1">{sales.length} total sales</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={handleExportExcel}>
            Excel
          </Button>
          <Button variant="outline" size="sm" icon={FileText} onClick={handleExportCSV}>
            CSV
          </Button>
          <Link href="/sales/new">
            <Button size="sm" icon={Plus}>Add Sale</Button>
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-emerald-50 border-emerald-200">
          <CardContent className="p-4">
            <p className="text-sm text-emerald-700">Total Revenue</p>
            <p className="text-2xl font-bold text-emerald-900">{formatCurrency(totalRevenue)}</p>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <p className="text-sm text-blue-700">Total Paid</p>
            <p className="text-2xl font-bold text-blue-900">{formatCurrency(totalPaid)}</p>
          </CardContent>
        </Card>
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <p className="text-sm text-red-700">Total Due</p>
            <p className="text-2xl font-bold text-red-900">{formatCurrency(totalDue)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by artwork, buyer, or print number..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
        />
      </div>

      {/* Sales Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Sales</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Artwork</TableHead>
                <TableHead>Print No.</TableHead>
                <TableHead className="text-right">List Price</TableHead>
                <TableHead className="text-right">Discount</TableHead>
                <TableHead className="text-right">Final Price</TableHead>
                <TableHead className="text-right">Paid</TableHead>
                <TableHead className="text-right">Due</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Delivery</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(sale => (
                <TableRow key={sale.id}>
                  <TableCell>{formatDate(sale.soldDate)}</TableCell>
                  <TableCell>
                    <p className="font-medium">{sale.buyerName}</p>
                  </TableCell>
                  <TableCell>{sale.artworkTitle}</TableCell>
                  <TableCell className="font-mono">{sale.printNumber}</TableCell>
                  <TableCell className="text-right">{formatCurrency(sale.listPrice)}</TableCell>
                  <TableCell className="text-right">
                    {sale.discountAmount > 0 ? (
                      <span className="text-orange-600">-{formatCurrency(sale.discountAmount)}</span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(sale.finalPrice)}</TableCell>
                  <TableCell className="text-right text-emerald-600">{formatCurrency(sale.amountPaid)}</TableCell>
                  <TableCell className="text-right text-red-600">{formatCurrency(sale.amountDue)}</TableCell>
                  <TableCell>
                    <StatusBadge status={sale.paymentStatus} />
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={sale.deliveryStatus} />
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
