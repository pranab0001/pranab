import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const discounts = await prisma.discount.findMany({
      include: {
        artwork: true,
      },
      orderBy: { date: 'desc' },
    })

    const discountsWithDetails = discounts.map(d => ({
      id: d.id,
      artworkTitle: d.artwork?.title || 'Unknown',
      listPrice: Number(d.listPrice),
      discountAmount: Number(d.discountAmount),
      discountPercentage: d.discountPercentage ? Number(d.discountPercentage) : null,
      finalPrice: Number(d.finalPrice),
      reason: d.reason,
      approvalNote: d.approvalNote,
      date: d.date,
    }))

    return NextResponse.json(discountsWithDetails)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch discounts' }, { status: 500 })
  }
}
