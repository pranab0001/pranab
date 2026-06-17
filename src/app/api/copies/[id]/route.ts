import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const copy = await prisma.printCopy.findUnique({
      where: { id: params.id },
      include: {
        artwork: true,
        edition: true,
        buyer: true,
        lead: true,
        sale: true,
        gift: { include: { recipient: true } },
      },
    })

    if (!copy) {
      return NextResponse.json({ error: 'Copy not found' }, { status: 404 })
    }

    return NextResponse.json(copy)
  } catch (error) {
    console.error('Copy detail error:', error)
    return NextResponse.json({ error: 'Failed to fetch copy' }, { status: 500 })
  }
}
