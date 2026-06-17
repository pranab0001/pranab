import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const clients = await prisma.client.findMany({
      include: {
        boughtCopies: {
          include: { artwork: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    const clientsWithStats = clients.map(client => ({
      id: client.id,
      name: client.name,
      phone: client.phone,
      email: client.email,
      company: client.company,
      address: client.address,
      collectorType: client.collectorType,
      totalPurchases: client.totalPurchases,
      totalPaid: Number(client.totalPaid),
      totalUnpaid: Number(client.totalUnpaid),
      totalGiftsReceived: client.totalGiftsReceived,
      notes: client.notes,
      createdAt: client.createdAt,
      artworks: client.boughtCopies.map(c => c.artwork?.title).filter(Boolean),
    }))

    return NextResponse.json(clientsWithStats)
  } catch (error) {
    console.error('Clients error:', error)
    return NextResponse.json({ error: 'Failed to fetch clients' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const client = await prisma.client.create({
      data: body,
    })
    return NextResponse.json(client, { status: 201 })
  } catch (error) {
    console.error('Create client error:', error)
    return NextResponse.json({ error: 'Failed to create client' }, { status: 500 })
  }
}
