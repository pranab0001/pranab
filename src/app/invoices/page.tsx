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
  FileDown,
  Eye,
  Printer,
} from 'lucide-react'
import Link from 'next/link'

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/invoices')
      .then(res => res.json())
      .then(data => {
        setInvoices(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = invoices.filter(inv =>
    inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
    inv.buyerName.toLowerCase().includes(search.toLowerCase()) ||
    inv.artworkTitle.toLowerCase().includes(search.toLowerCase())
  )

  const handleExportExcel = () => {
    const data = filtered.map(inv => ({
      'Invoice No.': inv.invoiceNumber,
      'Date': formatDate(inv.issueDate),
      'Buyer': inv.buyerName,
      'Artwork': inv.artworkTitle,
      'Print No.': inv.printNumber,
      'List Price': inv.listPrice,
      'Discount': inv.discountAmount || 0,
      'Final Price': inv.finalPrice,
      'Status': inv.status,
      'Due Date': inv.dueDate ? formatDate(inv.dueDate) : '-',
    }))
    exportToExcel(data, `invoices_${new Date().toISOString().split('T')[0]}`, 'Invoices')
  }

  const handleGeneratePDF = (invoice: any) => {
    // Client-side PDF generation using window.print() for now
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head><title>Invoice ${invoice.invoiceNumber}</title></head>
          <body style="font-family: Arial; padding: 40px; max-width: 800px; margin: 0 auto;">
            <h1 style="color: #333;">INVOICE</h1>
            <p><strong>Invoice #:</strong> ${invoice.invoiceNumber}</p>
            <p><strong>Date:</strong> ${formatDate(invoice.issueDate)}</p>
            <hr style="margin: 20px 0;" />
            <p><strong>Bill To:</strong><br/>${invoice.buyerName}<br/>${invoice.buyerEmail || ''}<br/>${invoice.buyerAddress || ''}</p>
            <hr style="margin: 20px 0;" />
            <table style="width: 100%; border-collapse: collapse;">
              <tr style="background: #f5f5f5;">
                <th style="padding: 10px; text-align: left;">Artwork</th>
                <th style="padding: 10px; text-align: left;">Print No.</th>
                <th style="padding: 10px; text-align: right;">Price</th>
              </tr>
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">${invoice.artworkTitle}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">${invoice.printNumber}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">${formatCurrency(invoice.listPrice)}</td>
              </tr>
              ${invoice.discountAmount > 0 ? `
              <tr>
                <td style="padding: 10px; color: #f97316;" colspan="2">Discount</td>
                <td style="padding: 10px; text-align: right; color: #f97316;">-${formatCurrency(invoice.discountAmount)}</td>
              </tr>` : ''}
              <tr style="font-weight: bold;">
                <td style="padding: 10px;" colspan="2">Total</td>
                <td style="padding: 10px; text-align: right;">${formatCurrency(invoice.finalPrice)}</td>
              </tr>
            </table>
            <p style="margin-top: 40px; color: #666; font-size: 12px;">Thank you for your business!</p>
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
          <p className="text-gray-500 mt-1">{invoices.length} invoices</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={handleExportExcel}>
            Excel
          </Button>
          <Button variant="outline" size="sm" icon={FileText} onClick={() => exportToCSV(filtered.map(inv => ({
            'Invoice No.': inv.invoiceNumber,
            'Date': formatDate(inv.issueDate),
            'Buyer': inv.buyerName,
            'Artwork': inv.artworkTitle,
            'Print No.': inv.printNumber,
            'List Price': inv.listPrice,
            'Discount': inv.discountAmount || 0,
            'Final Price': inv.finalPrice,
            'Status': inv.status,
          })), `invoices_${new Date().toISOString().split('T')[0]}`)}>
            CSV
          </Button>
          <Link href="/invoices/new">
            <Button size="sm" icon={Plus}>Create Invoice</Button>
          </Link>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search invoices..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Invoices</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice No.</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Buyer</TableHead>
                <TableHead>Artwork</TableHead>
                <TableHead>Print No.</TableHead>
                <TableHead className="text-right">List Price</TableHead>
                <TableHead className="text-right">Discount</TableHead>
                <TableHead className="text-right">Final Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(inv => (
                <TableRow key={inv.id}>
                  <TableCell className="font-mono font-medium">{inv.invoiceNumber}</TableCell>
                  <TableCell>{formatDate(inv.issueDate)}</TableCell>
                  <TableCell>{inv.buyerName}</TableCell>
                  <TableCell>{inv.artworkTitle}</TableCell>
                  <TableCell className="font-mono">{inv.printNumber}</TableCell>
                  <TableCell className="text-right">{formatCurrency(inv.listPrice)}</TableCell>
                  <TableCell className="text-right">
                    {inv.discountAmount > 0 ? (
                      <span className="text-orange-600">-{formatCurrency(inv.discountAmount)}</span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(inv.finalPrice)}</TableCell>
                  <TableCell>
                    <StatusBadge status={inv.status} />
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" className="px-2" onClick={() => handleGeneratePDF(inv)}>
                        <Printer className="w-4 h-4 text-gray-600" />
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
