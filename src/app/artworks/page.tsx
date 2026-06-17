'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { formatCurrency } from '@/lib/utils'
import { exportToExcel, exportToCSV } from '@/lib/export'
import type { ArtworkWithStats } from '@/types'
import {
  Plus,
  Search,
  Download,
  FileSpreadsheet,
  FileText,
  Image,
  ArrowRight,
  Eye,
  Edit,
  Trash2,
} from 'lucide-react'
import Link from 'next/link'

export default function ArtworksPage() {
  const [artworks, setArtworks] = useState<ArtworkWithStats[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetch('/api/artworks')
      .then(res => res.json())
      .then(data => {
        setArtworks(data)
        setLoading(false)
      })
  }, [])

  const filtered = artworks.filter(a =>
    a.title.toLowerCase().includes(search.toLowerCase()) ||
    a.artworkCode.toLowerCase().includes(search.toLowerCase()) ||
    a.artistName.toLowerCase().includes(search.toLowerCase())
  )

  const handleExportExcel = () => {
    const data = filtered.map(a => ({
      'Artwork Code': a.artworkCode,
      'Title': a.title,
      'Artist': a.artistName,
      'Series': a.seriesName || '-',
      'Year': a.year || '-',
      'Print Type': a.printType,
      'Edition Size': a.editionSize,
      'Base Price': a.basePrice,
      'Available': a.copiesAvailable,
      'Sold': a.copiesSold,
      'Gifted': a.copiesGifted,
      'Reserved': a.copiesReserved,
      'Total Revenue': a.totalRevenue,
      'Pending Payment': a.pendingPaymentAmount,
      'Status': a.status,
    }))
    exportToExcel(data, `artworks_${new Date().toISOString().split('T')[0]}`, 'Artworks')
  }

  const handleExportCSV = () => {
    const data = filtered.map(a => ({
      'Artwork Code': a.artworkCode,
      'Title': a.title,
      'Artist': a.artistName,
      'Series': a.seriesName || '-',
      'Year': a.year || '-',
      'Print Type': a.printType,
      'Edition Size': a.editionSize,
      'Base Price': a.basePrice,
      'Available': a.copiesAvailable,
      'Sold': a.copiesSold,
      'Gifted': a.copiesGifted,
      'Reserved': a.copiesReserved,
      'Total Revenue': a.totalRevenue,
      'Pending Payment': a.pendingPaymentAmount,
      'Status': a.status,
    }))
    exportToCSV(data, `artworks_${new Date().toISOString().split('T')[0]}`)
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
          <h1 className="text-2xl font-bold text-gray-900">Artwork Inventory</h1>
          <p className="text-gray-500 mt-1">{artworks.length} artworks · {artworks.reduce((s, a) => s + a.copiesAvailable, 0)} available copies</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={handleExportExcel}>
            Excel
          </Button>
          <Button variant="outline" size="sm" icon={FileText} onClick={handleExportCSV}>
            CSV
          </Button>
          <Link href="/artworks/new">
            <Button size="sm" icon={Plus}>Add Artwork</Button>
          </Link>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by title, code, or artist..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900 text-sm"
        />
      </div>

      {/* Artwork Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(artwork => (
          <Card key={artwork.id} className="overflow-hidden hover:shadow-md transition-shadow">
            <div className="h-40 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
              {artwork.image ? (
                <img src={artwork.image} alt={artwork.title} className="w-full h-full object-cover" />
              ) : (
                <Image className="w-12 h-12 text-gray-400" />
              )}
            </div>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-xs text-gray-500 font-mono">{artwork.artworkCode}</p>
                  <h3 className="font-semibold text-gray-900">{artwork.title}</h3>
                </div>
                <StatusBadge status={artwork.status} />
              </div>
              <p className="text-sm text-gray-600 mb-3">{artwork.artistName} · {artwork.year}</p>

              <div className="grid grid-cols-4 gap-2 mb-3 text-center">
                <div className="bg-green-50 rounded-lg p-2">
                  <p className="text-lg font-bold text-green-700">{artwork.copiesAvailable}</p>
                  <p className="text-xs text-green-600">Available</p>
                </div>
                <div className="bg-emerald-50 rounded-lg p-2">
                  <p className="text-lg font-bold text-emerald-700">{artwork.copiesSold}</p>
                  <p className="text-xs text-emerald-600">Sold</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-2">
                  <p className="text-lg font-bold text-purple-700">{artwork.copiesGifted}</p>
                  <p className="text-xs text-purple-600">Gifted</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-2">
                  <p className="text-lg font-bold text-blue-700">{artwork.copiesReserved}</p>
                  <p className="text-xs text-blue-600">Reserved</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <div>
                  <p className="text-xs text-gray-500">Revenue</p>
                  <p className="font-semibold text-gray-900">{formatCurrency(artwork.totalRevenue)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">Pending</p>
                  <p className="font-semibold text-red-600">{formatCurrency(artwork.pendingPaymentAmount)}</p>
                </div>
              </div>

              <div className="flex gap-2 mt-3">
                <Link href={`/artworks/${artwork.id}`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full" icon={Eye}>View</Button>
                </Link>
                <Button variant="ghost" size="sm" icon={Edit} />
                <Button variant="ghost" size="sm" icon={Trash2} className="text-red-600" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <Image className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No artworks found</p>
        </div>
      )}
    </div>
  )
}
