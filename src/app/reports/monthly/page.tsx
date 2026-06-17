'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'
import { exportToExcel, exportToCSV } from '@/lib/export'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import {
  FileSpreadsheet,
  FileText,
  Calendar,
  TrendingUp,
  TrendingDown,
  Gift,
  Tag,
  AlertCircle,
  ShoppingCart,
} from 'lucide-react'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#f97316']

export default function MonthlyReportPage() {
  const [report, setReport] = useState<any>(null)
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(new Date().getMonth() + 1)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/reports?type=monthly&year=${year}&month=${month}`)
      .then(res => res.json())
      .then(data => {
        setReport(data)
        setLoading(false)
      })
  }, [year, month])

  const handleExportExcel = () => {
    if (!report) return
    const data = [{
      'Month': `${MONTHS[month - 1]} ${year}`,
      'Total Revenue': report.totalRevenue,
      'Total Paid': report.totalPaid,
      'Total Unpaid': report.totalUnpaid,
      'Partial Payments': report.totalPartial,
      'Sales Count': report.totalSalesCount,
      'Gifted Value': report.totalGiftedValue,
      'Discounts Given': report.totalDiscountGiven,
      'Artworks Sold': report.artworksSold,
      'Artworks Gifted': report.artworksGifted,
      'Pending Payments': report.pendingPayments,
    }]
    exportToExcel(data, `monthly_report_${year}_${month}`, 'Monthly Report')
  }

  const pieData = report ? [
    { name: 'Paid', value: Number(report.totalPaid), color: '#10b981' },
    { name: 'Unpaid', value: Number(report.totalUnpaid), color: '#ef4444' },
    { name: 'Partial', value: Number(report.totalPartial), color: '#f59e0b' },
  ].filter(d => d.value > 0) : []

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    )
  }

  if (!report) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Monthly Report</h1>
          <p className="text-gray-500 mt-1">{MONTHS[month - 1]} {year}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={handleExportExcel}>
            Excel
          </Button>
          <Button variant="outline" size="sm" icon={FileText} onClick={() => {
            if (!report) return
            exportToCSV([{
              'Month': `${MONTHS[month - 1]} ${year}`,
              'Total Revenue': report.totalRevenue,
              'Total Paid': report.totalPaid,
              'Total Unpaid': report.totalUnpaid,
              'Sales Count': report.totalSalesCount,
              'Gifted Value': report.totalGiftedValue,
              'Discounts': report.totalDiscountGiven,
            }], `monthly_report_${year}_${month}`)
          }}>
            CSV
          </Button>
        </div>
      </div>

      {/* Month/Year Selector */}
      <div className="flex gap-3">
        <select
          value={month}
          onChange={e => setMonth(parseInt(e.target.value))}
          className="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
        >
          {MONTHS.map((m, i) => (
            <option key={m} value={i + 1}>{m}</option>
          ))}
        </select>
        <select
          value={year}
          onChange={e => setYear(parseInt(e.target.value))}
          className="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900"
        >
          {[2023, 2024, 2025, 2026].map(y => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-emerald-50 border-emerald-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <p className="text-sm text-emerald-700">Total Revenue</p>
            </div>
            <p className="text-2xl font-bold text-emerald-900">{formatCurrency(report.totalRevenue)}</p>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <ShoppingCart className="w-4 h-4 text-blue-600" />
              <p className="text-sm text-blue-700">Sales Count</p>
            </div>
            <p className="text-2xl font-bold text-blue-900">{report.totalSalesCount}</p>
          </CardContent>
        </Card>
        <Card className="bg-purple-50 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Gift className="w-4 h-4 text-purple-600" />
              <p className="text-sm text-purple-700">Gifted Value</p>
            </div>
            <p className="text-2xl font-bold text-purple-900">{formatCurrency(report.totalGiftedValue)}</p>
          </CardContent>
        </Card>
        <Card className="bg-orange-50 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Tag className="w-4 h-4 text-orange-600" />
              <p className="text-sm text-orange-700">Discounts</p>
            </div>
            <p className="text-2xl font-bold text-orange-900">{formatCurrency(report.totalDiscountGiven)}</p>
          </CardContent>
        </Card>
        <Card className="bg-emerald-50 border-emerald-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <p className="text-sm text-emerald-700">Total Paid</p>
            </div>
            <p className="text-2xl font-bold text-emerald-900">{formatCurrency(report.totalPaid)}</p>
          </CardContent>
        </Card>
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingDown className="w-4 h-4 text-red-600" />
              <p className="text-sm text-red-700">Total Unpaid</p>
            </div>
            <p className="text-2xl font-bold text-red-900">{formatCurrency(report.totalUnpaid)}</p>
          </CardContent>
        </Card>
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <p className="text-sm text-amber-700">Pending Payments</p>
            </div>
            <p className="text-2xl font-bold text-amber-900">{report.pendingPayments}</p>
          </CardContent>
        </Card>
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4 text-gray-600" />
              <p className="text-sm text-gray-700">Artworks Sold</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{report.artworksSold}</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Payment Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-4">
              {pieData.map(d => (
                <div key={d.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-sm">{d.name}: {formatCurrency(d.value)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Selling Artworks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {report.topArtworks?.map((artwork: any, i: number) => (
                <div key={artwork.title} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-gray-900 text-white text-xs flex items-center justify-center font-bold">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-medium text-gray-900">{artwork.title}</p>
                      <p className="text-xs text-gray-500">{artwork.count} sold</p>
                    </div>
                  </div>
                  <p className="font-semibold text-gray-900">{formatCurrency(artwork.revenue)}</p>
                </div>
              ))}
              {!report.topArtworks?.length && (
                <p className="text-center text-gray-500 py-8">No sales this month</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
