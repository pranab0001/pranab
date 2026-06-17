import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'monthly'
    const year = parseInt(searchParams.get('year') || new Date().getFullYear().toString())
    const month = parseInt(searchParams.get('month') || (new Date().getMonth() + 1).toString())

    if (type === 'monthly') {
      const startOfMonth = new Date(year, month - 1, 1)
      const endOfMonth = new Date(year, month, 0, 23, 59, 59)

      const sales = await prisma.sale.findMany({
        where: { soldDate: { gte: startOfMonth, lte: endOfMonth } },
      })
      const gifts = await prisma.gift.findMany({
        where: { giftDate: { gte: startOfMonth, lte: endOfMonth } },
      })

      const totalRevenue = sales.reduce((sum, s) => sum + Number(s.finalPrice), 0)
      const totalPaid = sales.reduce((sum, s) => sum + Number(s.amountPaid), 0)
      const totalUnpaid = sales.reduce((sum, s) => sum + Number(s.amountDue), 0)
      const totalPartial = sales.filter(s => s.paymentStatus === 'Partial').reduce((sum, s) => sum + Number(s.amountPaid), 0)
      const totalGiftedValue = gifts.reduce((sum, g) => sum + Number(g.estimatedValue), 0)
      const totalDiscountGiven = sales.reduce((sum, s) => sum + Number(s.discountAmount), 0)
      const pendingPayments = sales.filter(s => s.paymentStatus === 'Unpaid' || s.paymentStatus === 'Partial').length

      const salesWithArtwork = await prisma.sale.findMany({
        where: { soldDate: { gte: startOfMonth, lte: endOfMonth } },
        include: { printCopy: { include: { artwork: true } } },
      })

      const artworkMap: Record<string, { title: string; count: number; revenue: number }> = {}
      salesWithArtwork.forEach(s => {
        const title = s.printCopy?.artwork?.title || 'Unknown'
        if (!artworkMap[title]) artworkMap[title] = { title, count: 0, revenue: 0 }
        artworkMap[title].count++
        artworkMap[title].revenue += Number(s.finalPrice)
      })

      return NextResponse.json({
        year,
        month,
        totalRevenue,
        totalPaid,
        totalUnpaid,
        totalPartial,
        totalSalesCount: sales.length,
        totalGiftedValue,
        totalDiscountGiven,
        artworksSold: sales.length,
        artworksGifted: gifts.length,
        pendingPayments,
        topArtworks: Object.values(artworkMap).sort((a, b) => b.revenue - a.revenue).slice(0, 5),
      })
    }

    if (type === 'yearly') {
      const startOfYear = new Date(year, 0, 1)
      const endOfYear = new Date(year, 11, 31, 23, 59, 59)

      const sales = await prisma.sale.findMany({
        where: { soldDate: { gte: startOfYear, lte: endOfYear } },
      })
      const gifts = await prisma.gift.findMany({
        where: { giftDate: { gte: startOfYear, lte: endOfYear } },
      })
      const allCopies = await prisma.printCopy.findMany({
        where: { status: 'Available' },
      })

      const totalRevenue = sales.reduce((sum, s) => sum + Number(s.finalPrice), 0)
      const totalPaid = sales.reduce((sum, s) => sum + Number(s.amountPaid), 0)
      const totalUnpaid = sales.reduce((sum, s) => sum + Number(s.amountDue), 0)
      const totalGiftedValue = gifts.reduce((sum, g) => sum + Number(g.estimatedValue), 0)
      const totalDiscountValue = sales.reduce((sum, s) => sum + Number(s.discountAmount), 0)
      const unsoldInventoryValue = allCopies.reduce((sum, c) => sum + Number(c.listPrice), 0)
      const averageSalePrice = sales.length > 0 ? totalRevenue / sales.length : 0

      const monthlyData = []
      for (let m = 1; m <= 12; m++) {
        const startOfMonth = new Date(year, m - 1, 1)
        const endOfMonth = new Date(year, m, 0, 23, 59, 59)
        const monthSales = await prisma.sale.findMany({
          where: { soldDate: { gte: startOfMonth, lte: endOfMonth } },
        })
        monthlyData.push({
          month: m,
          revenue: monthSales.reduce((sum, s) => sum + Number(s.finalPrice), 0),
          paid: monthSales.reduce((sum, s) => sum + Number(s.amountPaid), 0),
          sales: monthSales.length,
        })
      }

      return NextResponse.json({
        year,
        totalRevenue,
        totalPaid,
        totalUnpaid,
        totalGiftedValue,
        totalDiscountValue,
        artworksSold: sales.length,
        artworksGifted: gifts.length,
        averageSalePrice,
        unsoldInventoryValue,
        monthlyData,
      })
    }

    return NextResponse.json({ error: 'Invalid report type' }, { status: 400 })
  } catch (error) {
    console.error('Reports error:', error)
    return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 })
  }
}
