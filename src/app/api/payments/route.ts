import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const payments = await prisma.payment.findMany({
      include: {
        sale: {
          include: {
            buyer: true,
            printCopy: { include: { artwork: true } },
          },
        },
      },
      orderBy: { paymentDate: 'desc' },
    })

    const paymentsWithDetails = payments.map(p => ({
      id: p.id,
      amount: Number(p.amount),
      paymentMethod: p.paymentMethod,
      paymentDate: p.paymentDate,
      notes: p.notes,
      saleId: p.saleId,
      buyerName: p.sale?.buyer?.name || 'Unknown',
      artworkTitle: p.sale?.printCopy?.artwork?.title || 'Unknown',
      printNumber: p.sale?.printCopy?.printNumber || '',
    }))

    return NextResponse.json(paymentsWithDetails)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 })
  }
}
