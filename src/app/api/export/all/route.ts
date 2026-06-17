import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const data = {
      artworks: await prisma.artwork.findMany({ include: { editions: true, printCopies: true } }),
      clients: await prisma.client.findMany(),
      leads: await prisma.lead.findMany({ include: { activities: true } }),
      sales: await prisma.sale.findMany({ include: { payments: true } }),
      gifts: await prisma.gift.findMany(),
      discounts: await prisma.discount.findMany(),
      reservations: await prisma.reservation.findMany(),
      invoices: await prisma.invoice.findMany(),
      certificates: await prisma.certificate.findMany(),
      monthlyReports: await prisma.monthlyReport.findMany(),
      yearlyReports: await prisma.yearlyReport.findMany(),
    }
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to export data' }, { status: 500 })
  }
}
