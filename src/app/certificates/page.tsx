'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { formatDate } from '@/lib/utils'
import { exportToExcel, exportToCSV } from '@/lib/export'
import {
  Plus,
  Search,
  FileSpreadsheet,
  FileText,
  Printer,
  Award,
} from 'lucide-react'
import Link from 'next/link'

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/certificates')
      .then(res => res.json())
      .then(data => {
        setCertificates(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const filtered = certificates.filter(cert =>
    cert.certificateNumber.toLowerCase().includes(search.toLowerCase()) ||
    cert.ownerName.toLowerCase().includes(search.toLowerCase()) ||
    cert.artworkTitle.toLowerCase().includes(search.toLowerCase())
  )

  const handleExportExcel = () => {
    const data = filtered.map(cert => ({
      'Certificate No.': cert.certificateNumber,
      'Issue Date': formatDate(cert.issueDate),
      'Owner': cert.ownerName,
      'Artwork': cert.artworkTitle,
      'Artist': cert.artistName,
      'Print No.': cert.printNumber,
      'Edition Size': cert.editionSize,
      'Medium': cert.medium || '-',
    }))
    exportToExcel(data, `certificates_${new Date().toISOString().split('T')[0]}`, 'Certificates')
  }

  const handleGenerateCertificate = (cert: any) => {
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Certificate ${cert.certificateNumber}</title>
            <style>
              body { font-family: 'Georgia', serif; padding: 60px; max-width: 900px; margin: 0 auto; background: #fafafa; }
              .border { border: 8px double #333; padding: 40px; background: white; }
              h1 { text-align: center; font-size: 36px; letter-spacing: 8px; margin-bottom: 10px; }
              h2 { text-align: center; font-size: 18px; color: #666; margin-bottom: 40px; }
              .field { margin: 20px 0; font-size: 16px; }
              .label { font-weight: bold; color: #333; }
              .value { color: #555; }
              .footer { margin-top: 60px; text-align: center; font-size: 12px; color: #999; }
              .signature { margin-top: 40px; border-top: 1px solid #333; padding-top: 10px; width: 200px; }
            </style>
          </head>
          <body>
            <div class="border">
              <h1>CERTIFICATE OF AUTHENTICITY</h1>
              <h2>Original Fine Art Print</h2>
              <div class="field"><span class="label">Certificate Number:</span> <span class="value">${cert.certificateNumber}</span></div>
              <div class="field"><span class="label">This certifies that:</span></div>
              <div class="field" style="text-align: center; font-size: 20px; margin: 30px 0;">
                <strong>${cert.ownerName}</strong>
              </div>
              <div class="field">is the registered owner of the following original artwork:</div>
              <div class="field" style="text-align: center; font-size: 22px; margin: 30px 0;">
                <strong>"${cert.artworkTitle}"</strong><br/>
                <span style="font-size: 16px;">by ${cert.artistName}</span>
              </div>
              <div class="field"><span class="label">Print Number:</span> <span class="value">${cert.printNumber} of ${cert.editionSize}</span></div>
              <div class="field"><span class="label">Medium:</span> <span class="value">${cert.medium || 'Archival Print'}</span></div>
              <div class="field"><span class="label">Issue Date:</span> <span class="value">${formatDate(cert.issueDate)}</span></div>
              <div style="display: flex; justify-content: space-between; margin-top: 60px;">
                <div class="signature">Artist Signature</div>
                <div class="signature">Gallery Stamp</div>
              </div>
              <div class="footer">This certificate guarantees the authenticity of the artwork described above.</div>
            </div>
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
          <h1 className="text-2xl font-bold text-gray-900">Certificates</h1>
          <p className="text-gray-500 mt-1">{certificates.length} certificates issued</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={handleExportExcel}>
            Excel
          </Button>
          <Button variant="outline" size="sm" icon={FileText} onClick={() => exportToCSV(filtered.map(cert => ({
            'Certificate No.': cert.certificateNumber,
            'Issue Date': formatDate(cert.issueDate),
            'Owner': cert.ownerName,
            'Artwork': cert.artworkTitle,
            'Artist': cert.artistName,
            'Print No.': cert.printNumber,
            'Edition Size': cert.editionSize,
          })), `certificates_${new Date().toISOString().split('T')[0]}`)}>
            CSV
          </Button>
          <Link href="/certificates/new">
            <Button size="sm" icon={Plus}>Issue Certificate</Button>
          </Link>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search certificates..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Certificates</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Certificate No.</TableHead>
                <TableHead>Issue Date</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Artwork</TableHead>
                <TableHead>Artist</TableHead>
                <TableHead>Print No.</TableHead>
                <TableHead>Edition Size</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(cert => (
                <TableRow key={cert.id}>
                  <TableCell className="font-mono font-medium">{cert.certificateNumber}</TableCell>
                  <TableCell>{formatDate(cert.issueDate)}</TableCell>
                  <TableCell>{cert.ownerName}</TableCell>
                  <TableCell>{cert.artworkTitle}</TableCell>
                  <TableCell>{cert.artistName}</TableCell>
                  <TableCell className="font-mono">{cert.printNumber}</TableCell>
                  <TableCell>{cert.editionSize}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm" className="px-2" onClick={() => handleGenerateCertificate(cert)}>
                      <Printer className="w-4 h-4 text-purple-600" />
                    </Button>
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
