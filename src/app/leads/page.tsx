'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { formatCurrency, formatDate } from '@/lib/utils'
import { exportToExcel, exportToCSV } from '@/lib/export'
import type { LeadWithDetails } from '@/types'
import {
  Plus,
  Search,
  FileSpreadsheet,
  FileText,
  Users,
  Calendar,
  Phone,
  Mail,
} from 'lucide-react'
import Link from 'next/link'

export default function LeadsPage() {
  const [leads, setLeads] = useState<LeadWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/leads')
      .then(res => res.json())
      .then(data => {
        setLeads(data)
        setLoading(false)
      })
  }, [])

  const filtered = leads.filter(l =>
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    (l.company && l.company.toLowerCase().includes(search.toLowerCase())) ||
    (l.source && l.source.toLowerCase().includes(search.toLowerCase()))
  )

  const handleExportExcel = () => {
    const data = filtered.map(l => ({
      'Name': l.name,
      'Company': l.company || '-',
      'Phone': l.phone || '-',
      'Email': l.email || '-',
      'Source': l.source || '-',
      'Interested Artwork': l.interestedArtworkTitle || '-',
      'Print Number': l.interestedPrintNumber || '-',
      'Budget': l.budget || 0,
      'Status': l.status,
      'Follow-up Date': l.followUpDate ? formatDate(l.followUpDate) : '-',
      'Activities': l.activityCount,
      'Notes': l.notes || '-',
    }))
    exportToExcel(data, `leads_${new Date().toISOString().split('T')[0]}`, 'Leads')
  }

  const upcomingFollowUps = filtered.filter(l => l.followUpDate && new Date(l.followUpDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))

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
          <h1 className="text-2xl font-bold text-gray-900">Leads CRM</h1>
          <p className="text-gray-500 mt-1">{leads.length} leads · {upcomingFollowUps.length} upcoming follow-ups</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={handleExportExcel}>
            Excel
          </Button>
          <Button variant="outline" size="sm" icon={FileText} onClick={() => exportToCSV(filtered.map(l => ({
            'Name': l.name,
            'Company': l.company || '-',
            'Source': l.source || '-',
            'Interested Artwork': l.interestedArtworkTitle || '-',
            'Budget': l.budget || 0,
            'Status': l.status,
            'Follow-up': l.followUpDate ? formatDate(l.followUpDate) : '-',
          })), `leads_${new Date().toISOString().split('T')[0]}`)}>
            CSV
          </Button>
          <Link href="/leads/new">
            <Button size="sm" icon={Plus}>Add Lead</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {['New', 'Contacted', 'Interested', 'Negotiating', 'Won', 'Lost'].map(status => {
          const count = leads.filter(l => l.status === status).length
          return (
            <Card key={status} className={count > 0 ? 'bg-blue-50 border-blue-200' : ''}>
              <CardContent className="p-3 text-center">
                <p className="text-2xl font-bold">{count}</p>
                <p className="text-xs text-gray-600">{status}</p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search leads..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Leads</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Interested In</TableHead>
                <TableHead className="text-right">Budget</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Follow-up</TableHead>
                <TableHead>Activities</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(lead => (
                <TableRow key={lead.id}>
                  <TableCell>
                    <p className="font-medium">{lead.name}</p>
                    {lead.company && <p className="text-xs text-gray-500">{lead.company}</p>}
                  </TableCell>
                  <TableCell>
                    <p className="text-sm flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {lead.phone || '-'}
                    </p>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Mail className="w-3 h-3" /> {lead.email || '-'}
                    </p>
                  </TableCell>
                  <TableCell>{lead.source || '-'}</TableCell>
                  <TableCell>
                    <p className="text-sm">{lead.interestedArtworkTitle || '-'}</p>
                    {lead.interestedPrintNumber && <p className="text-xs text-gray-500">{lead.interestedPrintNumber}</p>}
                  </TableCell>
                  <TableCell className="text-right">
                    {lead.budget ? formatCurrency(lead.budget) : <span className="text-gray-400">—</span>}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={lead.status} />
                  </TableCell>
                  <TableCell>
                    {lead.followUpDate ? (
                      <span className={`text-sm ${new Date(lead.followUpDate) <= new Date() ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
                        <Calendar className="w-3 h-3 inline mr-1" />
                        {formatDate(lead.followUpDate)}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="text-sm">{lead.activityCount} activities</span>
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
