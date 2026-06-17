'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { DashboardStats } from '@/types'
import {
  TrendingUp,
  TrendingDown,
  Gift,
  Tag,
  ShoppingCart,
  Users,
  Calendar,
  AlertCircle,
  Package,
  ArrowRight,
  Plus,
} from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard')
      .then(res => res.json())
      .then(data => {
        setStats(data)
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    )
  }

  if (!stats) return null

  const statCards = [
    {
      title: 'Sales This Month',
      value: formatCurrency(stats.totalSalesThisMonth),
      icon: TrendingUp,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      title: 'Sales This Year',
      value: formatCurrency(stats.totalSalesThisYear),
      icon: TrendingUp,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: 'Total Paid',
      value: formatCurrency(stats.totalPaidAmount),
      icon: ShoppingCart,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      title: 'Total Unpaid',
      value: formatCurrency(stats.totalUnpaidAmount),
      icon: AlertCircle,
      color: 'text-red-600',
      bg: 'bg-red-50',
    },
    {
      title: 'Partial Payments',
      value: formatCurrency(stats.totalPartialPayments),
      icon: TrendingDown,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      title: 'Gifted Value',
      value: formatCurrency(stats.totalGiftedValue),
      icon: Gift,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
    {
      title: 'Discounts Given',
      value: formatCurrency(stats.totalDiscountsGiven),
      icon: Tag,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
    },
    {
      title: 'Pending Payments',
      value: stats.pendingPayments.toString(),
      icon: AlertCircle,
      color: 'text-red-600',
      bg: 'bg-red-50',
    },
    {
      title: 'Artworks Sold',
      value: stats.artworksSold.toString(),
      icon: ShoppingCart,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      title: 'Artworks Gifted',
      value: stats.artworksGifted.toString(),
      icon: Gift,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
    {
      title: 'Reserved Copies',
      value: stats.reservedCopies.toString(),
      icon: Calendar,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: 'Available Inventory',
      value: stats.availableInventory.toString(),
      icon: Package,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of your art business</p>
        </div>
        <div className="flex gap-2">
          <Link href="/sales/new">
            <Button icon={Plus}>Add Sale</Button>
          </Link>
          <Link href="/gifts/new">
            <Button variant="secondary" icon={Gift}>Add Gift</Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon
          return (
            <Card key={card.title}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">{card.title}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
                  </div>
                  <div className={`p-3 rounded-lg ${card.bg}`}>
                    <Icon className={`w-5 h-5 ${card.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sales */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Sales</CardTitle>
            <Link href="/sales">
              <Button variant="ghost" size="sm" icon={ArrowRight}>View All</Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              {stats.recentSales.map((sale) => (
                <div key={sale.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900">{sale.artworkTitle}</p>
                    <p className="text-sm text-gray-500">{sale.printNumber} · {sale.buyerName}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(sale.finalPrice)}</p>
                    <StatusBadge status={sale.paymentStatus} />
                  </div>
                </div>
              ))}
              {stats.recentSales.length === 0 && (
                <div className="px-6 py-8 text-center text-gray-500">No recent sales</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Gifts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Gifts</CardTitle>
            <Link href="/gifts">
              <Button variant="ghost" size="sm" icon={ArrowRight}>View All</Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              {stats.recentGifts.map((gift) => (
                <div key={gift.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                  <div>
                    <p className="font-medium text-gray-900">{gift.artworkTitle}</p>
                    <p className="text-sm text-gray-500">{gift.printNumber} · {gift.recipientName}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(gift.estimatedValue)}</p>
                    <StatusBadge status={gift.reason} />
                  </div>
                </div>
              ))}
              {stats.recentGifts.length === 0 && (
                <div className="px-6 py-8 text-center text-gray-500">No recent gifts</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Best Selling Artworks */}
        <Card>
          <CardHeader>
            <CardTitle>Best Selling Artworks</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              {stats.bestSellingArtworks.map((artwork, i) => (
                <div key={artwork.title} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-gray-900 text-white text-xs flex items-center justify-center font-bold">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-medium text-gray-900">{artwork.title}</p>
                      <p className="text-sm text-gray-500">{artwork.count} sold</p>
                    </div>
                  </div>
                  <p className="font-medium text-gray-900">{formatCurrency(artwork.revenue)}</p>
                </div>
              ))}
              {stats.bestSellingArtworks.length === 0 && (
                <div className="px-6 py-8 text-center text-gray-500">No sales yet</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Collectors */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Top Collectors</CardTitle>
            <Link href="/clients">
              <Button variant="ghost" size="sm" icon={ArrowRight}>View All</Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              {stats.topCollectors.map((collector, i) => (
                <div key={collector.name} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-gray-900 text-white text-xs flex items-center justify-center font-bold">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-medium text-gray-900">{collector.name}</p>
                      <p className="text-sm text-gray-500">{collector.purchases} purchases</p>
                    </div>
                  </div>
                  <p className="font-medium text-emerald-600">{formatCurrency(collector.totalPaid)}</p>
                </div>
              ))}
              {stats.topCollectors.length === 0 && (
                <div className="px-6 py-8 text-center text-gray-500">No collectors yet</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Follow-up Leads */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Follow-up Leads</CardTitle>
            <Link href="/leads">
              <Button variant="ghost" size="sm" icon={ArrowRight}>View All</Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              {stats.followUpLeads.map((lead) => (
                <div key={lead.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                      <Users className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{lead.name}</p>
                      <p className="text-sm text-gray-500">
                        Interested in: {lead.interestedArtwork}
                        {lead.budget && ` · Budget: ${formatCurrency(lead.budget)}`}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">Follow-up: {formatDate(lead.followUpDate)}</p>
                    <StatusBadge status={lead.status} />
                  </div>
                </div>
              ))}
              {stats.followUpLeads.length === 0 && (
                <div className="px-6 py-8 text-center text-gray-500">No follow-ups needed</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
