'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  LineChart,
  Line,
} from 'recharts'
import {
  FileSpreadsheet,
  FileText,
  Calendar,
  TrendingUp,
  TrendingDown,
  Gift,
  Tag,
  Package,
  BarChart3,
} from 'lucide-react'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function YearlyReportPage() {
  const [report, setReport] = useState<any>(null)
  const [year, setYear] = useState(new Date().getFullYear())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/reports?type=yearly&year=${year}`)
      .then(res => res.json())
      .then(data => {
        setReport(data)
        setLoading(false)
      })
  }, [year])

  const handleExportExcel = () => {
    if (!report) return
    const data = [{
      'Year': year,
      'Total Revenue': report.totalRevenue,
      'Total Paid': report.totalPaid,
      'Total Unpaid': report.totalUnpaid,
      'Gifted Value': report.totalGiftedValue,
      'Discounts': report.totalDiscountValue,
      'Artworks Sold': report.artworksSold,
      'Artworks Gifted': report.artworksGifted,
      'Average Sale Price': report.averageSalePrice,
      'Unsold Inventory': report.unsoldInventoryValue,
    }]
    exportToExcel(data, `yearly_report_${year}`, 'Yearly Report')
  }

  const chartData = report?.monthlyData?.map((m: any) => ({
    month: MONTHS[m.month - 1],
    revenue: m.revenue,
    paid: m.paid,
    sales: m.sales,
  })) || []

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Yearly Report</h1>
          <p className="text-gray-500 mt-1">{year}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={FileSpreadsheet} onClick={handleExportExcel}>
            Excel
          </Button>
          <Button variant="outline" size="sm" icon={FileText} onClick={() => {
            if (!report) return
            exportToCSV([{
              'Year': year,
              'Total Revenue': report.totalRevenue,
              'Total Paid': report.totalPaid,
              'Total Unpaid': report.totalUnpaid,
              'Gifted Value': report.totalGiftedValue,
              'Discounts': report.totalDiscountValue,
              'Artworks Sold': report.artworksSold,
              'Artworks Gifted': report.artworksGifted,
              'Avg Sale Price': report.averageSalePrice,
              'Unsold Inventory': report.unsoldInventoryValue,
            }], `yearly_report_${year}`)
          }}>
            CSV
          </Button>
        </div>
      </div>

      <div className="flex gap-3">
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
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <p className="text-sm text-blue-700">Artworks Sold</p>
            </div>
            <p className="text-2xl font-bold text-blue-900">{report.artworksSold}</p>
          </CardContent>
        </Card>
        <Card className="bg-purple-50 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Gift className="w-4 h-4 text-purple-600" />
              <p className="text-sm text-purple-700">Artworks Gifted</p>
            </div>
            <p className="text-2xl font-bold text-purple-900">{report.artworksGifted}</p>
          </CardContent>
        </Card>
        <Card className="bg-orange-50 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Tag className="w-4 h-4 text-orange-600" />
              <p className="text-sm text-orange-700">Total Discounts</p>
            </div>
            <p className="text-2xl font-bold text-orange-900">{formatCurrency(report.totalDiscountValue)}</p>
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
        <Card className="bg-gray-50 border-gray-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-4 h-4 text-gray-600" />
              <p className="text-sm text-gray-700">Unsold Inventory</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(report.unsoldInventoryValue)}</p>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <p className="text-sm text-blue-700">Avg Sale Price</p>
            </div>
            <p className="text-2xl font-bold text-blue-900">{formatCurrency(report.averageSalePrice)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Sales Chart</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis tickFormatter={(value) => `NPR ${value / 1000}K`} />
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
              <Bar dataKey="revenue" fill="#10b981" name="Revenue" />
              <Bar dataKey="paid" fill="#3b82f6" name="Paid" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Monthly Sales Count</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="sales" stroke="#8b5cf6" strokeWidth={2} name="Sales Count" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
