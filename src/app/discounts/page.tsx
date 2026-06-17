'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { formatCurrency, formatDate } from '@/lib/utils'
import { exportToExcel, exportToCSV } from '@/lib/export'
import {
  Search,
  FileSpreadsheet,
  FileText,
  Tag,
  TrendingDown,
} from 'lucide-react'

export default function DiscountsPage() {
  const [discounts, setDiscounts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/discounts')
      .then(res => res.json())
      .then(data => {
        setDiscounts(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = discounts.filter(d =>
    d.artworkTitle.toLowerCase().includes(search.toLowerCase()) ||
    d.reason.toLowerCase().includes(search.toLowerCase())
  )

  const totalDiscounts = filtered.reduce((sum, d) => sum + d.discountAmount, 0)

  const handleExportExcel = () => {
    const data = filtered.map(d => ({
      'Date': formatDate(d.date),
      'Artwork': d.artworkTitle,
      'List Price': d.listPrice,
      'Discount Amount': d.discountAmount,
      'Discount %': d.discountPercentage || '-',
      'Final Price': d.finalPrice,
      'Reason': d.reason,
      'Approval': d.approvalNote || '-',
    }))
    exportToExcel(data, `discounts_${new Date().toISOString().split('T')[0]}`, 'Discounts')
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
          <h1 className="text-2xl font-bold text-gray-900">Discounts</h1>
          <p className="text-gray-500 mt-1">{discounts.length} discounts · Total: {formatCurrency(totalDiscounts)}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={handleExportExcel}>
            Excel
          </Button>
          <Button variant="outline" size="sm" icon={FileText} onClick={() => exportToCSV(filtered.map(d => ({
            'Date': formatDate(d.date),
            'Artwork': d.artworkTitle,
            'Discount': d.discountAmount,
            'Final Price': d.finalPrice,
            'Reason': d.reason,
          })), `discounts_${new Date().toISOString().split('T')[0]}`)}>
            CSV
          </Button>
        </div>
      </div>

      <Card className="bg-orange-50 border-orange-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="w-4 h-4 text-orange-600" />
            <p className="text-sm text-orange-700">Total Discounts Given</p>
          </div>
          <p className="text-2xl font-bold text-orange-900">{formatCurrency(totalDiscounts)}</p>
        </CardContent>
      </Card>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search discounts..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Discount History</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Artwork</TableHead>
                <TableHead className="text-right">List Price</TableHead>
                <TableHead className="text-right">Discount</TableHead>
                <TableHead className="text-right">%</TableHead>
                <TableHead className="text-right">Final Price</TableHead>
                <TableHead>Reason</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(discount => (
                <TableRow key={discount.id}>
                  <TableCell>{formatDate(discount.date)}</TableCell>
                  <TableCell className="font-medium">{discount.artworkTitle}</TableCell>
                  <TableCell className="text-right">{formatCurrency(discount.listPrice)}</TableCell>
                  <TableCell className="text-right text-orange-600">-{formatCurrency(discount.discountAmount)}</TableCell>
                  <TableCell className="text-right">
                    {discount.discountPercentage ? (
                      <span className="text-orange-600">{discount.discountPercentage}%</span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(discount.finalPrice)}</TableCell>
                  <TableCell>
                    <StatusBadge status={discount.reason} />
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
