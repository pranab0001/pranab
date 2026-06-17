'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { formatCurrency } from '@/lib/utils'
import { exportToExcel, exportToCSV } from '@/lib/export'
import type { ClientWithStats } from '@/types'
import {
  Plus,
  Search,
  FileSpreadsheet,
  FileText,
  Users,
  ShoppingCart,
  Gift,
  AlertCircle,
} from 'lucide-react'
import Link from 'next/link'

export default function ClientsPage() {
  const [clients, setClients] = useState<ClientWithStats[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/clients')
      .then(res => res.json())
      .then(data => {
        setClients(data)
        setLoading(false)
      })
  }, [])

  const filtered = clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.company && c.company.toLowerCase().includes(search.toLowerCase())) ||
    (c.email && c.email.toLowerCase().includes(search.toLowerCase()))
  )

  const handleExportExcel = () => {
    const data = filtered.map(c => ({
      'Name': c.name,
      'Type': c.collectorType,
      'Company': c.company || '-',
      'Phone': c.phone || '-',
      'Email': c.email || '-',
      'Address': c.address || '-',
      'Purchases': c.totalPurchases,
      'Total Paid': c.totalPaid,
      'Total Unpaid': c.totalUnpaid,
      'Gifts Received': c.totalGiftsReceived,
      'Notes': c.notes || '-',
    }))
    exportToExcel(data, `clients_${new Date().toISOString().split('T')[0]}`, 'Clients')
  }

  const totalPaid = filtered.reduce((sum, c) => sum + c.totalPaid, 0)
  const totalUnpaid = filtered.reduce((sum, c) => sum + c.totalUnpaid, 0)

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
          <h1 className="text-2xl font-bold text-gray-900">Clients & Collectors</h1>
          <p className="text-gray-500 mt-1">{clients.length} clients</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={handleExportExcel}>
            Excel
          </Button>
          <Button variant="outline" size="sm" icon={FileText} onClick={() => exportToCSV(filtered.map(c => ({
            'Name': c.name,
            'Type': c.collectorType,
            'Company': c.company || '-',
            'Phone': c.phone || '-',
            'Email': c.email || '-',
            'Purchases': c.totalPurchases,
            'Total Paid': c.totalPaid,
            'Total Unpaid': c.totalUnpaid,
            'Gifts Received': c.totalGiftsReceived,
          })), `clients_${new Date().toISOString().split('T')[0]}`)}>
            CSV
          </Button>
          <Link href="/clients/new">
            <Button size="sm" icon={Plus}>Add Client</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-emerald-50 border-emerald-200">
          <CardContent className="p-4">
            <p className="text-sm text-emerald-700">Total Paid by Clients</p>
            <p className="text-2xl font-bold text-emerald-900">{formatCurrency(totalPaid)}</p>
          </CardContent>
        </Card>
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <p className="text-sm text-red-700">Total Unpaid</p>
            <p className="text-2xl font-bold text-red-900">{formatCurrency(totalUnpaid)}</p>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <p className="text-sm text-blue-700">Total Clients</p>
            <p className="text-2xl font-bold text-blue-900">{clients.length}</p>
          </CardContent>
        </Card>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name, company, or email..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Clients</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead className="text-right">Purchases</TableHead>
                <TableHead className="text-right">Total Paid</TableHead>
                <TableHead className="text-right">Unpaid</TableHead>
                <TableHead className="text-right">Gifts</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(client => (
                <TableRow key={client.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-white text-xs font-bold">
                        {client.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium">{client.name}</p>
                        {client.company && <p className="text-xs text-gray-500">{client.company}</p>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={client.collectorType} />
                  </TableCell>
                  <TableCell>
                    <p className="text-sm">{client.phone || '-'}</p>
                    <p className="text-xs text-gray-500">{client.email || '-'}</p>
                  </TableCell>
                  <TableCell className="text-right">{client.totalPurchases}</TableCell>
                  <TableCell className="text-right text-emerald-600 font-medium">{formatCurrency(client.totalPaid)}</TableCell>
                  <TableCell className="text-right text-red-600">{formatCurrency(client.totalUnpaid)}</TableCell>
                  <TableCell className="text-right">{client.totalGiftsReceived}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
