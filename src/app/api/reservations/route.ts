import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const reservations = await prisma.reservation.findMany({
      include: {
        printCopy: {
          include: { artwork: true },
        },
      },
      orderBy: { reservationDate: 'desc' },
    })

    const reservationsWithDetails = reservations.map(r => ({
      id: r.id,
      printCopyId: r.printCopyId,
      artworkTitle: r.printCopy?.artwork?.title || 'Unknown',
      printNumber: r.printCopy?.printNumber || '',
      reservedBy: r.reservedBy,
      reservationDate: r.reservationDate,
      expectedPaymentDate: r.expectedPaymentDate,
      expiryDate: r.expiryDate,
      status: r.status,
      notes: r.notes,
      isExpired: new Date() > new Date(r.expiryDate),
    }))

    return NextResponse.json(reservationsWithDetails)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch reservations' }, { status: 500 })
  }
}
