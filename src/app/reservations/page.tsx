'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { formatDate } from '@/lib/utils'
import { exportToExcel, exportToCSV } from '@/lib/export'
import {
  Plus,
  Search,
  FileSpreadsheet,
  FileText,
  Calendar,
  Clock,
  AlertTriangle,
  ShoppingCart,
  X,
} from 'lucide-react'
import Link from 'next/link'

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/reservations')
      .then(res => res.json())
      .then(data => {
        setReservations(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = reservations.filter(r =>
    r.artworkTitle.toLowerCase().includes(search.toLowerCase()) ||
    r.reservedBy.toLowerCase().includes(search.toLowerCase())
  )

  const activeReservations = filtered.filter(r => r.status === 'active' && !r.isExpired)
  const expiredReservations = filtered.filter(r => r.isExpired)

  const handleExportExcel = () => {
    const data = filtered.map(r => ({
      'Artwork': r.artworkTitle,
      'Print No.': r.printNumber,
      'Reserved By': r.reservedBy,
      'Reservation Date': formatDate(r.reservationDate),
      'Expected Payment': r.expectedPaymentDate ? formatDate(r.expectedPaymentDate) : '-',
      'Expiry Date': formatDate(r.expiryDate),
      'Status': r.status,
      'Expired': r.isExpired ? 'Yes' : 'No',
    }))
    exportToExcel(data, `reservations_${new Date().toISOString().split('T')[0]}`, 'Reservations')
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
          <h1 className="text-2xl font-bold text-gray-900">Reservations</h1>
          <p className="text-gray-500 mt-1">
            {activeReservations.length} active · {expiredReservations.length} expired
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={handleExportExcel}>
            Excel
          </Button>
          <Button variant="outline" size="sm" icon={FileText} onClick={() => exportToCSV(filtered.map(r => ({
            'Artwork': r.artworkTitle,
            'Print No.': r.printNumber,
            'Reserved By': r.reservedBy,
            'Expiry': formatDate(r.expiryDate),
            'Status': r.status,
          })), `reservations_${new Date().toISOString().split('T')[0]}`)}>
            CSV
          </Button>
          <Link href="/reservations/new">
            <Button size="sm" icon={Plus}>New Reservation</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <p className="text-sm text-blue-700">Active Reservations</p>
            </div>
            <p className="text-2xl font-bold text-blue-900">{activeReservations.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <p className="text-sm text-red-700">Expired Reservations</p>
            </div>
            <p className="text-2xl font-bold text-red-900">{expiredReservations.length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search reservations..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Reservations</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Artwork</TableHead>
                <TableHead>Print No.</TableHead>
                <TableHead>Reserved By</TableHead>
                <TableHead>Reservation Date</TableHead>
                <TableHead>Expected Payment</TableHead>
                <TableHead>Expiry Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(reservation => (
                <TableRow key={reservation.id} className={reservation.isExpired ? 'bg-red-50' : ''}>
                  <TableCell className="font-medium">{reservation.artworkTitle}</TableCell>
                  <TableCell className="font-mono">{reservation.printNumber}</TableCell>
                  <TableCell>{reservation.reservedBy}</TableCell>
                  <TableCell>{formatDate(reservation.reservationDate)}</TableCell>
                  <TableCell>
                    {reservation.expectedPaymentDate ? formatDate(reservation.expectedPaymentDate) : <span className="text-gray-400">—</span>}
                  </TableCell>
                  <TableCell>
                    <span className={reservation.isExpired ? 'text-red-600 font-medium' : 'text-gray-600'}>
                      <Clock className="w-3 h-3 inline mr-1" />
                      {formatDate(reservation.expiryDate)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={reservation.status} />
                    {reservation.isExpired && (
                      <span className="ml-2 text-xs text-red-600 font-medium">EXPIRED</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {!reservation.isExpired && (
                        <Button variant="ghost" size="sm" className="px-2" title="Convert to Sale">
                          <ShoppingCart className="w-4 h-4 text-emerald-600" />
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" className="px-2" title="Cancel">
                        <X className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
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
