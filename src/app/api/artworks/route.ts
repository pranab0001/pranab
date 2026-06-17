import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const artworks = await prisma.artwork.findMany({
      include: {
        editions: true,
        printCopies: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    const artworksWithStats = artworks.map(artwork => {
      const copies = artwork.printCopies
      const copiesAvailable = copies.filter(c => c.status === 'Available').length
      const copiesSold = copies.filter(c => c.status === 'Sold').length
      const copiesGifted = copies.filter(c => c.status === 'Gifted').length
      const copiesReserved = copies.filter(c => c.status === 'Reserved').length
      const totalRevenue = copies
        .filter(c => c.status === 'Sold')
        .reduce((sum, c) => sum + Number(c.amountPaid), 0)
      const pendingPaymentAmount = copies
        .filter(c => c.status === 'Sold' && (c.paymentStatus === 'Unpaid' || c.paymentStatus === 'Partial'))
        .reduce((sum, c) => sum + Number(c.amountDue), 0)

      return {
        id: artwork.id,
        title: artwork.title,
        artistName: artwork.artistName,
        artworkCode: artwork.artworkCode,
        seriesName: artwork.seriesName,
        year: artwork.year,
        image: artwork.image,
        printType: artwork.printType,
        editionSize: artwork.editionSize,
        basePrice: Number(artwork.basePrice),
        status: artwork.status,
        copiesAvailable,
        copiesSold,
        copiesGifted,
        copiesReserved,
        totalRevenue,
        pendingPaymentAmount,
        editions: artwork.editions.map(e => ({
          id: e.id,
          editionName: e.editionName,
          editionSize: e.editionSize,
          basePrice: Number(e.basePrice),
        })),
      }
    })

    return NextResponse.json(artworksWithStats)
  } catch (error) {
    console.error('Artworks error:', error)
    return NextResponse.json({ error: 'Failed to fetch artworks' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { editions, ...artworkData } = body

    const artwork = await prisma.artwork.create({
      data: {
        ...artworkData,
        basePrice: artworkData.basePrice,
        userId: artworkData.userId || 'default',
      },
    })

    if (editions && editions.length > 0) {
      await prisma.edition.createMany({
        data: editions.map((e: any) => ({
          artworkId: artwork.id,
          editionName: e.editionName,
          editionSize: e.editionSize,
          printType: e.printType || artwork.printType,
          paperCanvasType: e.paperCanvasType,
          basePrice: e.basePrice || artwork.basePrice,
        })),
      })
    }

    // Create print copies for each edition
    const createdEditions = await prisma.edition.findMany({
      where: { artworkId: artwork.id },
    })

    for (const edition of createdEditions) {
      const copies = []
      for (let i = 1; i <= edition.editionSize; i++) {
        copies.push({
          artworkId: artwork.id,
          editionId: edition.id,
          printNumber: `${i}/${edition.editionSize}`,
          copyType: i <= 2 ? 'AP' : i <= 4 ? 'PP' : 'Regular',
          status: 'Available',
          paymentStatus: 'Not Applicable',
          displayStatus: 'AVAILABLE',
          listPrice: Number(edition.basePrice),
          discountAmount: 0,
          finalPrice: Number(edition.basePrice),
          amountPaid: 0,
          amountDue: 0,
        })
      }
      await prisma.printCopy.createMany({ data: copies })
    }

    return NextResponse.json(artwork, { status: 201 })
  } catch (error) {
    console.error('Create artwork error:', error)
    return NextResponse.json({ error: 'Failed to create artwork' }, { status: 500 })
  }
}
