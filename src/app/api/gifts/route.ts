import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const gifts = await prisma.gift.findMany({
      include: {
        recipient: true,
        printCopy: {
          include: { artwork: true },
        },
      },
      orderBy: { giftDate: 'desc' },
    })

    const giftsWithDetails = gifts.map(gift => ({
      id: gift.id,
      recipientName: gift.recipient?.name || 'Unknown',
      recipientId: gift.recipientId,
      artworkTitle: gift.printCopy?.artwork?.title || 'Unknown',
      artworkId: gift.artworkId,
      printNumber: gift.printCopy?.printNumber || '',
      printCopyId: gift.printCopyId,
      reason: gift.reason,
      estimatedValue: Number(gift.estimatedValue),
      giftDate: gift.giftDate,
      certificateIssued: gift.certificateIssued,
      notes: gift.notes,
    }))

    return NextResponse.json(giftsWithDetails)
  } catch (error) {
    console.error('Gifts error:', error)
    return NextResponse.json({ error: 'Failed to fetch gifts' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { recipientId, printCopyId, artworkId, editionId, reason, estimatedValue, giftDate, notes } = body

    const gift = await prisma.gift.create({
      data: {
        recipientId,
        artworkId,
        editionId: editionId || null,
        printCopyId,
        reason,
        estimatedValue,
        giftDate: new Date(giftDate),
        certificateIssued: false,
        notes,
      },
    })

    // Update print copy
    await prisma.printCopy.update({
      where: { id: printCopyId },
      data: {
        status: 'Gifted',
        paymentStatus: 'Not Applicable',
        displayStatus: 'GIFTED',
        giftId: gift.id,
        amountPaid: 0,
        amountDue: 0,
        finalPrice: 0,
      },
    })

    // Update client gifts received
    await prisma.client.update({
      where: { id: recipientId },
      data: {
        totalGiftsReceived: { increment: 1 },
      },
    })

    return NextResponse.json(gift, { status: 201 })
  } catch (error) {
    console.error('Create gift error:', error)
    return NextResponse.json({ error: 'Failed to create gift' }, { status: 500 })
  }
}
