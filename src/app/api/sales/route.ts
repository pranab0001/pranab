import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const sales = await prisma.sale.findMany({
      include: {
        buyer: true,
        printCopy: {
          include: { artwork: true },
        },
        payments: true,
      },
      orderBy: { soldDate: 'desc' },
    })

    const salesWithDetails = sales.map(sale => ({
      id: sale.id,
      buyerName: sale.buyer?.name || 'Unknown',
      buyerId: sale.buyerId,
      artworkTitle: sale.printCopy?.artwork?.title || 'Unknown',
      artworkId: sale.artworkId,
      editionName: sale.printCopy?.edition?.editionName || null,
      printNumber: sale.printCopy?.printNumber || '',
      printCopyId: sale.printCopyId,
      listPrice: Number(sale.listPrice),
      discountAmount: Number(sale.discountAmount),
      finalPrice: Number(sale.finalPrice),
      amountPaid: Number(sale.amountPaid),
      amountDue: Number(sale.amountDue),
      paymentStatus: sale.paymentStatus,
      paymentMethod: sale.paymentMethod,
      invoiceNumber: sale.invoiceNumber,
      deliveryStatus: sale.deliveryStatus,
      soldDate: sale.soldDate,
      notes: sale.notes,
      paymentCount: sale.payments?.length || 0,
    }))

    return NextResponse.json(salesWithDetails)
  } catch (error) {
    console.error('Sales error:', error)
    return NextResponse.json({ error: 'Failed to fetch sales' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { buyerId, printCopyId, listPrice, discountAmount, finalPrice, amountPaid, paymentMethod, invoiceNumber, soldDate, notes } = body

    const amountDue = finalPrice - amountPaid
    let paymentStatus = 'Unpaid'
    if (amountPaid >= finalPrice) paymentStatus = 'Paid'
    else if (amountPaid > 0) paymentStatus = 'Partial'

    // Create sale
    const sale = await prisma.sale.create({
      data: {
        buyerId,
        artworkId: body.artworkId,
        editionId: body.editionId || null,
        printCopyId,
        listPrice,
        discountAmount: discountAmount || 0,
        finalPrice,
        amountPaid,
        amountDue,
        paymentStatus,
        paymentMethod,
        invoiceNumber,
        deliveryStatus: 'pending',
        soldDate: new Date(soldDate),
        notes,
      },
    })

    // Update print copy
    await prisma.printCopy.update({
      where: { id: printCopyId },
      data: {
        status: 'Sold',
        paymentStatus,
        displayStatus: paymentStatus === 'Paid' ? 'SOLD — PAID' : paymentStatus === 'Partial' ? 'SOLD — PARTIAL' : 'SOLD — UNPAID',
        buyerId,
        discountAmount: discountAmount || 0,
        finalPrice,
        amountPaid,
        amountDue,
        invoiceNumber,
        saleId: sale.id,
      },
    })

    // Create payment record if amount paid
    if (amountPaid > 0) {
      await prisma.payment.create({
        data: {
          saleId: sale.id,
          amount: amountPaid,
          paymentMethod: paymentMethod || 'Cash',
          paymentDate: new Date(soldDate),
        },
      })
    }

    // Update client totals
    const client = await prisma.client.findUnique({ where: { id: buyerId } })
    if (client) {
      await prisma.client.update({
        where: { id: buyerId },
        data: {
          totalPurchases: { increment: 1 },
          totalPaid: { increment: amountPaid },
          totalUnpaid: { increment: amountDue },
        },
      })
    }

    return NextResponse.json(sale, { status: 201 })
  } catch (error) {
    console.error('Create sale error:', error)
    return NextResponse.json({ error: 'Failed to create sale' }, { status: 500 })
  }
}
