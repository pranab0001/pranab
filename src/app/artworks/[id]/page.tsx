'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { formatCurrency } from '@/lib/utils'
import {
  ArrowLeft,
  Image,
  ShoppingCart,
  Gift,
  Calendar,
  Tag,
  Edit,
  Trash2,
} from 'lucide-react'
import Link from 'next/link'

export default function ArtworkDetailPage() {
  const params = useParams()
  const [artwork, setArtwork] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.id) {
      fetch(`/api/artworks/${params.id}`)
        .then(res => res.json())
        .then(data => {
          setArtwork(data)
          setLoading(false)
        })
    }
  }, [params.id])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    )
  }

  if (!artwork) return null

  const copies = artwork.printCopies || []
  const available = copies.filter((c: any) => c.status === 'Available')
  const sold = copies.filter((c: any) => c.status === 'Sold')
  const gifted = copies.filter((c: any) => c.status === 'Gifted')
  const reserved = copies.filter((c: any) => c.status === 'Reserved')

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/artworks">
          <Button variant="ghost" size="sm" icon={ArrowLeft}>Back</Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{artwork.title}</h1>
          <p className="text-gray-500">{artwork.artworkCode} · {artwork.artistName}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card>
            <div className="h-64 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center rounded-t-xl">
              {artwork.image ? (
                <img src={artwork.image} alt={artwork.title} className="w-full h-full object-cover rounded-t-xl" />
              ) : (
                <Image className="w-16 h-16 text-gray-400" />
              )}
            </div>
            <CardContent className="p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Series</span>
                <span className="text-sm font-medium">{artwork.seriesName || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Year</span>
                <span className="text-sm font-medium">{artwork.year || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Print Type</span>
                <span className="text-sm font-medium">{artwork.printType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Medium</span>
                <span className="text-sm font-medium">{artwork.medium || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Paper/Canvas</span>
                <span className="text-sm font-medium">{artwork.paperType || artwork.canvasType || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Edition Size</span>
                <span className="text-sm font-medium">{artwork.editionSize}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Base Price</span>
                <span className="text-sm font-medium">{formatCurrency(artwork.basePrice)}</span>
              </div>
              <div className="pt-3 border-t border-gray-100 flex gap-2">
                <Button variant="outline" size="sm" className="flex-1" icon={Edit}>Edit</Button>
                <Button variant="ghost" size="sm" icon={Trash2} className="text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-4 gap-3">
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-3 text-center">
                <p className="text-2xl font-bold text-green-700">{available.length}</p>
                <p className="text-xs text-green-600">Available</p>
              </CardContent>
            </Card>
            <Card className="bg-emerald-50 border-emerald-200">
              <CardContent className="p-3 text-center">
                <p className="text-2xl font-bold text-emerald-700">{sold.length}</p>
                <p className="text-xs text-emerald-600">Sold</p>
              </CardContent>
            </Card>
            <Card className="bg-purple-50 border-purple-200">
              <CardContent className="p-3 text-center">
                <p className="text-2xl font-bold text-purple-700">{gifted.length}</p>
                <p className="text-xs text-purple-600">Gifted</p>
              </CardContent>
            </Card>
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-3 text-center">
                <p className="text-2xl font-bold text-blue-700">{reserved.length}</p>
                <p className="text-xs text-blue-600">Reserved</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Print Copies</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Print No.</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {copies.map((copy: any) => (
                    <TableRow key={copy.id}>
                      <TableCell className="font-mono font-medium">{copy.printNumber}</TableCell>
                      <TableCell>{copy.copyType}</TableCell>
                      <TableCell>
                        <StatusBadge status={copy.displayStatus} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={copy.paymentStatus} />
                      </TableCell>
                      <TableCell>
                        {copy.buyer?.name || copy.reservedBy || <span className="text-gray-400">—</span>}
                      </TableCell>
                      <TableCell className="text-right">
                        {copy.status === 'Sold' ? formatCurrency(copy.finalPrice) : formatCurrency(copy.listPrice)}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {copy.status === 'Available' && (
                            <>
                              <Button variant="ghost" size="sm" className="px-2">
                                <ShoppingCart className="w-4 h-4 text-emerald-600" />
                              </Button>
                              <Button variant="ghost" size="sm" className="px-2">
                                <Gift className="w-4 h-4 text-purple-600" />
                              </Button>
                              <Button variant="ghost" size="sm" className="px-2">
                                <Calendar className="w-4 h-4 text-blue-600" />
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
