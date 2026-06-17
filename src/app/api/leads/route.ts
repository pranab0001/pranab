import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const leads = await prisma.lead.findMany({
      include: {
        printCopies: {
          include: { artwork: true },
        },
        _count: {
          select: { activities: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    const leadsWithDetails = leads.map(lead => ({
      id: lead.id,
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      company: lead.company,
      source: lead.source,
      interestedArtworkTitle: lead.printCopies?.[0]?.artwork?.title || null,
      interestedPrintNumber: lead.interestedPrintNumber,
      budget: lead.budget ? Number(lead.budget) : null,
      followUpDate: lead.followUpDate,
      status: lead.status,
      notes: lead.notes,
      createdAt: lead.createdAt,
      activityCount: lead._count?.activities || 0,
    }))

    return NextResponse.json(leadsWithDetails)
  } catch (error) {
    console.error('Leads error:', error)
    return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const lead = await prisma.lead.create({
      data: body,
    })
    return NextResponse.json(lead, { status: 201 })
  } catch (error) {
    console.error('Create lead error:', error)
    return NextResponse.json({ error: 'Failed to create lead' }, { status: 500 })
  }
}
