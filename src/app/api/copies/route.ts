import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const artworkId = searchParams.get('artworkId')
    const status = searchParams.get('status')

    const where: any = {}
    if (artworkId) where.artworkId = artworkId
    if (status) where.status = status

    const copies = await prisma.printCopy.findMany({
      where,
      include: {
        artwork: true,
        edition: true,
        buyer: true,
        lead: true,
        sale: true,
        gift: { include: { recipient: true } },
      },
      orderBy: [
        { artworkId: 'asc' },
        { printNumber: 'asc' },
      ],
    })

    const copiesWithDetails = copies.map(copy => ({
      id: copy.id,
      artworkId: copy.artworkId,
      artworkTitle: copy.artwork?.title || 'Unknown',
      artworkImage: copy.artwork?.image || null,
      editionName: copy.edition?.editionName || null,
      printNumber: copy.printNumber,
      copyType: copy.copyType,
      status: copy.status,
      paymentStatus: copy.paymentStatus,
      displayStatus: copy.displayStatus,
      listPrice: Number(copy.listPrice),
      discountAmount: Number(copy.discountAmount),
      finalPrice: Number(copy.finalPrice),
      amountPaid: Number(copy.amountPaid),
      amountDue: Number(copy.amountDue),
      buyerName: copy.buyer?.name || null,
      buyerId: copy.buyerId,
      leadName: copy.lead?.name || null,
      certificateNumber: copy.certificateNumber,
      invoiceNumber: copy.invoiceNumber,
      reservedBy: copy.reservedBy,
      reservationDate: copy.reservationDate,
      reservationExpiry: copy.reservationExpiry,
      notes: copy.notes,
    }))

    return NextResponse.json(copiesWithDetails)
  } catch (error) {
    console.error('Copies error:', error)
    return NextResponse.json({ error: 'Failed to fetch copies' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { id, ...updateData } = body

    const copy = await prisma.printCopy.update({
      where: { id },
      data: updateData,
    })

    return NextResponse.json(copy)
  } catch (error) {
    console.error('Update copy error:', error)
    return NextResponse.json({ error: 'Failed to update copy' }, { status: 500 })
  }
}
