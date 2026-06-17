'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { formatCurrency, formatDate } from '@/lib/utils'
import { exportToExcel, exportToCSV } from '@/lib/export'
import {
  Plus,
  Search,
  FileSpreadsheet,
  FileText,
  Gift,
  Award,
} from 'lucide-react'
import Link from 'next/link'

export default function GiftsPage() {
  const [gifts, setGifts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/gifts')
      .then(res => res.json())
      .then(data => {
        setGifts(data)
        setLoading(false)
      })
  }, [])

  const filtered = gifts.filter(g =>
    g.artworkTitle.toLowerCase().includes(search.toLowerCase()) ||
    g.recipientName.toLowerCase().includes(search.toLowerCase())
  )

  const handleExportExcel = () => {
    const data = filtered.map(g => ({
      'Date': formatDate(g.giftDate),
      'Recipient': g.recipientName,
      'Artwork': g.artworkTitle,
      'Print No.': g.printNumber,
      'Reason': g.reason,
      'Estimated Value': g.estimatedValue,
      'Certificate': g.certificateIssued ? 'Yes' : 'No',
      'Notes': g.notes || '-',
    }))
    exportToExcel(data, `gifts_${new Date().toISOString().split('T')[0]}`, 'Gifts')
  }

  const totalGiftedValue = filtered.reduce((sum, g) => sum + g.estimatedValue, 0)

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
          <h1 className="text-2xl font-bold text-gray-900">Gifts</h1>
          <p className="text-gray-500 mt-1">{gifts.length} gifts · Total value: {formatCurrency(totalGiftedValue)}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={handleExportExcel}>
            Excel
          </Button>
          <Button variant="outline" size="sm" icon={FileText} onClick={() => exportToCSV(filtered.map(g => ({
            'Date': formatDate(g.giftDate),
            'Recipient': g.recipientName,
            'Artwork': g.artworkTitle,
            'Print No.': g.printNumber,
            'Reason': g.reason,
            'Estimated Value': g.estimatedValue,
            'Certificate': g.certificateIssued ? 'Yes' : 'No',
          })), `gifts_${new Date().toISOString().split('T')[0]}`)}>
            CSV
          </Button>
          <Link href="/gifts/new">
            <Button size="sm" icon={Plus}>Add Gift</Button>
          </Link>
        </div>
      </div>

      <Card className="bg-purple-50 border-purple-200">
        <CardContent className="p-4">
          <p className="text-sm text-purple-700">Total Gifted Value</p>
          <p className="text-2xl font-bold text-purple-900">{formatCurrency(totalGiftedValue)}</p>
          <p className="text-xs text-purple-600 mt-1">Gifts reduce inventory but do not count as revenue</p>
        </CardContent>
      </Card>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by artwork or recipient..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Gifts</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Recipient</TableHead>
                <TableHead>Artwork</TableHead>
                <TableHead>Print No.</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead className="text-right">Est. Value</TableHead>
                <TableHead>Certificate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(gift => (
                <TableRow key={gift.id}>
                  <TableCell>{formatDate(gift.giftDate)}</TableCell>
                  <TableCell className="font-medium">{gift.recipientName}</TableCell>
                  <TableCell>{gift.artworkTitle}</TableCell>
                  <TableCell className="font-mono">{gift.printNumber}</TableCell>
                  <TableCell>
                    <StatusBadge status={gift.reason} />
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(gift.estimatedValue)}</TableCell>
                  <TableCell>
                    {gift.certificateIssued ? (
                      <Award className="w-5 h-5 text-purple-600" />
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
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
