import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const startOfYear = new Date(now.getFullYear(), 0, 1)

    // Sales this month
    const salesThisMonth = await prisma.sale.findMany({
      where: { soldDate: { gte: startOfMonth } },
      include: { buyer: true, printCopy: true },
    })

    // Sales this year
    const salesThisYear = await prisma.sale.findMany({
      where: { soldDate: { gte: startOfYear } },
      include: { buyer: true, printCopy: { include: { artwork: true } } },
    })

    // All sales for totals
    const allSales = await prisma.sale.findMany({
      include: { buyer: true, printCopy: { include: { artwork: true } } },
    })

    // All gifts
    const allGifts = await prisma.gift.findMany({
      include: { recipient: true, printCopy: { include: { artwork: true } } },
    })

    // All reservations
    const allReservations = await prisma.reservation.findMany({
      where: { status: 'active' },
    })

    // All print copies
    const allCopies = await prisma.printCopy.findMany()

    // All clients
    const allClients = await prisma.client.findMany({
      include: { boughtCopies: true },
    })

    // Leads needing follow-up
    const followUpLeads = await prisma.lead.findMany({
      where: {
        followUpDate: { lte: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000) },
        status: { not: 'Lost' },
      },
      include: { printCopies: { include: { artwork: true } } },
      orderBy: { followUpDate: 'asc' },
    })

    // Calculate stats
    const totalSalesThisMonth = salesThisMonth.reduce((sum, s) => sum + Number(s.finalPrice), 0)
    const totalSalesThisYear = salesThisYear.reduce((sum, s) => sum + Number(s.finalPrice), 0)
    const totalPaidAmount = allSales.reduce((sum, s) => sum + Number(s.amountPaid), 0)
    const totalUnpaidAmount = allSales.reduce((sum, s) => sum + Number(s.amountDue), 0)
    const totalPartialPayments = allSales
      .filter(s => s.paymentStatus === 'Partial')
      .reduce((sum, s) => sum + Number(s.amountPaid), 0)
    const totalGiftedValue = allGifts.reduce((sum, g) => sum + Number(g.estimatedValue), 0)
    const totalDiscountsGiven = allSales.reduce((sum, s) => sum + Number(s.discountAmount), 0)
    const artworksSold = allSales.length
    const artworksGifted = allGifts.length
    const reservedCopies = allReservations.length
    const pendingPayments = allSales.filter(s => s.paymentStatus === 'Unpaid' || s.paymentStatus === 'Partial').length
    const availableInventory = allCopies.filter(c => c.status === 'Available').length

    // Best selling artworks
    const artworkSales: Record<string, { title: string; count: number; revenue: number }> = {}
    allSales.forEach(sale => {
      const title = sale.printCopy?.artwork?.title || 'Unknown'
      if (!artworkSales[title]) {
        artworkSales[title] = { title, count: 0, revenue: 0 }
      }
      artworkSales[title].count++
      artworkSales[title].revenue += Number(sale.finalPrice)
    })
    const bestSellingArtworks = Object.values(artworkSales)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)

    // Top collectors
    const topCollectors = allClients
      .map(c => ({
        name: c.name,
        totalPaid: Number(c.totalPaid),
        purchases: c.totalPurchases,
      }))
      .sort((a, b) => b.totalPaid - a.totalPaid)
      .slice(0, 5)

    // Recent sales
    const recentSales = allSales
      .sort((a, b) => new Date(b.soldDate).getTime() - new Date(a.soldDate).getTime())
      .slice(0, 5)
      .map(s => ({
        id: s.id,
        artworkTitle: s.printCopy?.artwork?.title || 'Unknown',
        printNumber: s.printCopy?.printNumber || '',
        buyerName: s.buyer?.name || 'Unknown',
        finalPrice: Number(s.finalPrice),
        paymentStatus: s.paymentStatus,
        soldDate: s.soldDate,
      }))

    // Recent gifts
    const recentGifts = allGifts
      .sort((a, b) => new Date(b.giftDate).getTime() - new Date(a.giftDate).getTime())
      .slice(0, 5)
      .map(g => ({
        id: g.id,
        artworkTitle: g.printCopy?.artwork?.title || 'Unknown',
        printNumber: g.printCopy?.printNumber || '',
        recipientName: g.recipient?.name || 'Unknown',
        estimatedValue: Number(g.estimatedValue),
        giftDate: g.giftDate,
        reason: g.reason,
      }))

    // Follow-up leads
    const followUpLeadsFormatted = followUpLeads.map(l => ({
      id: l.id,
      name: l.name,
      interestedArtwork: l.printCopies?.[0]?.artwork?.title || 'Unknown',
      followUpDate: l.followUpDate || new Date(),
      status: l.status,
      budget: l.budget ? Number(l.budget) : null,
    }))

    return NextResponse.json({
      totalSalesThisMonth,
      totalSalesThisYear,
      totalPaidAmount,
      totalUnpaidAmount,
      totalPartialPayments,
      totalGiftedValue,
      totalDiscountsGiven,
      artworksSold,
      artworksGifted,
      reservedCopies,
      pendingPayments,
      availableInventory,
      bestSellingArtworks,
      topCollectors,
      recentSales,
      recentGifts,
      followUpLeads: followUpLeadsFormatted,
    })
  } catch (error) {
    console.error('Dashboard error:', error)
    return NextResponse.json({ error: 'Failed to fetch dashboard data' }, { status: 500 })
  }
}
