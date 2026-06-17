import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Clean existing data
  await prisma.payment.deleteMany()
  await prisma.sale.deleteMany()
  await prisma.gift.deleteMany()
  await prisma.discount.deleteMany()
  await prisma.reservation.deleteMany()
  await prisma.invoice.deleteMany()
  await prisma.certificate.deleteMany()
  await prisma.leadActivity.deleteMany()
  await prisma.lead.deleteMany()
  await prisma.printCopy.deleteMany()
  await prisma.edition.deleteMany()
  await prisma.client.deleteMany()
  await prisma.artwork.deleteMany()
  await prisma.user.deleteMany()
  await prisma.monthlyReport.deleteMany()
  await prisma.yearlyReport.deleteMany()

  // Create admin user
  const user = await prisma.user.create({
    data: {
      email: 'admin@artsales.com',
      name: 'Admin',
      role: 'admin',
    },
  })

  // Create Artworks
  const artworks = await Promise.all([
    prisma.artwork.create({
      data: {
        userId: user.id,
        title: 'Kathmandu Window Series',
        artistName: 'Ram Bahadur',
        artworkCode: 'KWS-001',
        seriesName: 'Kathmandu Urban',
        year: 2024,
        description: 'A stunning view of Kathmandu valley through traditional windows',
        printType: 'Giclee Print',
        medium: 'Archival Ink on Hahnemühle Paper',
        paperType: 'Hahnemühle Photo Rag 308gsm',
        editionSize: 50,
        basePrice: 50000,
        status: 'active',
      },
    }),
    prisma.artwork.create({
      data: {
        userId: user.id,
        title: 'Himalayan Dawn',
        artistName: 'Sita Sharma',
        artworkCode: 'HD-002',
        seriesName: 'Mountain Light',
        year: 2024,
        description: 'First light hitting the Annapurna range',
        printType: 'Fine Art Print',
        medium: 'Pigment Ink on Cotton Paper',
        paperType: 'Canson Infinity Platine',
        editionSize: 30,
        basePrice: 75000,
        status: 'active',
      },
    }),
    prisma.artwork.create({
      data: {
        userId: user.id,
        title: 'Street Life Patan',
        artistName: 'Ram Bahadur',
        artworkCode: 'SLP-003',
        seriesName: 'Urban Nepal',
        year: 2023,
        description: 'Daily life in the ancient city of Patan',
        printType: 'Giclee Print',
        medium: 'Archival Ink',
        paperType: 'Hahnemühle Photo Rag',
        editionSize: 40,
        basePrice: 35000,
        status: 'active',
      },
    }),
    prisma.artwork.create({
      data: {
        userId: user.id,
        title: 'Monsoon Meditation',
        artistName: 'Anjali Rai',
        artworkCode: 'MM-004',
        seriesName: 'Seasonal Nepal',
        year: 2024,
        description: 'Meditative scene during monsoon season',
        printType: 'Canvas Print',
        medium: 'Giclee on Canvas',
        canvasType: 'Premium Cotton Canvas',
        editionSize: 25,
        basePrice: 60000,
        status: 'active',
      },
    }),
  ])

  // Create Editions for each artwork
  const editions = await Promise.all(
    artworks.map((artwork) =>
      prisma.edition.create({
        data: {
          artworkId: artwork.id,
          editionName: `${artwork.title} - Standard Edition`,
          editionSize: artwork.editionSize,
          printType: artwork.printType,
          paperCanvasType: artwork.paperType || artwork.canvasType,
          basePrice: artwork.basePrice,
        },
      })
    )
  )

  // Create Print Copies for each artwork
  const printCopies: any[] = []
  for (let i = 0; i < artworks.length; i++) {
    const artwork = artworks[i]
    const edition = editions[i]

    for (let j = 1; j <= Math.min(10, artwork.editionSize); j++) {
      const copy = await prisma.printCopy.create({
        data: {
          artworkId: artwork.id,
          editionId: edition.id,
          printNumber: `${j}/${artwork.editionSize}`,
          copyType: j <= 2 ? 'AP' : j <= 4 ? 'PP' : 'Regular',
          status: 'Available',
          paymentStatus: 'Not Applicable',
          displayStatus: 'AVAILABLE',
          listPrice: artwork.basePrice,
          discountAmount: 0,
          finalPrice: artwork.basePrice,
          amountPaid: 0,
          amountDue: 0,
        },
      })
      printCopies.push(copy)
    }
  }

  // Create Clients
  const clients = await Promise.all([
    prisma.client.create({
      data: {
        name: 'Ram Sharma',
        phone: '+977-9841-123456',
        email: 'ram.sharma@gmail.com',
        company: 'Sharma Holdings',
        address: 'Lazimpat, Kathmandu',
        collectorType: 'Individual',
      },
    }),
    prisma.client.create({
      data: {
        name: 'Sita Rai',
        phone: '+977-9841-234567',
        email: 'sita.rai@outlook.com',
        company: 'Rai Enterprises',
        address: 'Baluwatar, Kathmandu',
        collectorType: 'Corporate',
      },
    }),
    prisma.client.create({
      data: {
        name: 'Kantipur Media Group',
        phone: '+977-1-4430000',
        email: 'art@kantipur.com',
        company: 'Kantipur Media Group',
        address: 'Tinkune, Kathmandu',
        collectorType: 'Corporate',
      },
    }),
    prisma.client.create({
      data: {
        name: 'Himalayan Bank Ltd',
        phone: '+977-1-4430001',
        email: 'culture@himalayanbank.com',
        company: 'Himalayan Bank',
        address: 'Kamalpokhari, Kathmandu',
        collectorType: 'Sponsor',
      },
    }),
    prisma.client.create({
      data: {
        name: 'Anita Gurung',
        phone: '+977-9841-345678',
        email: 'anita.g@gmail.com',
        company: '',
        address: 'Pokhara, Nepal',
        collectorType: 'Individual',
      },
    }),
  ])

  // Create Leads
  const leads = await Promise.all([
    prisma.lead.create({
      data: {
        name: 'Prakash Thapa',
        phone: '+977-9841-456789',
        email: 'prakash.t@gmail.com',
        source: 'Instagram',
        interestedArtworkId: artworks[0].id,
        interestedPrintNumber: '5/50',
        budget: 45000,
        followUpDate: new Date('2024-12-20'),
        status: 'Interested',
        notes: 'Interested in Kathmandu Window Series, wants to see in person',
      },
    }),
    prisma.lead.create({
      data: {
        name: 'Nepal Art Council',
        phone: '+977-1-4430002',
        email: 'events@nepalartcouncil.org',
        source: 'Referral',
        interestedArtworkId: artworks[1].id,
        budget: 100000,
        followUpDate: new Date('2024-12-18'),
        status: 'Negotiating',
        notes: 'Wants multiple pieces for annual exhibition',
      },
    }),
    prisma.lead.create({
      data: {
        name: 'Dubai Art Gallery',
        phone: '+971-50-1234567',
        email: 'buyer@dubaiart.ae',
        source: 'Art Fair',
        interestedArtworkId: artworks[3].id,
        interestedPrintNumber: '2/25',
        budget: 80000,
        followUpDate: new Date('2024-12-25'),
        status: 'New',
        notes: 'Met at Kathmandu Art Fair, interested in contemporary Nepali art',
      },
    }),
  ])

  // Create Lead Activities
  await Promise.all([
    prisma.leadActivity.create({
      data: {
        leadId: leads[0].id,
        type: 'Call',
        description: 'Initial call, sent portfolio',
      },
    }),
    prisma.leadActivity.create({
      data: {
        leadId: leads[0].id,
        type: 'Email',
        description: 'Follow-up with pricing details',
      },
    }),
    prisma.leadActivity.create({
      data: {
        leadId: leads[1].id,
        type: 'Meeting',
        description: 'Gallery visit, discussed bulk pricing',
      },
    }),
  ])

  // Update some print copies with sales, gifts, reservations
  // Sale 1: Ram Sharma bought KWS 1/50 - PAID
  await prisma.printCopy.update({
    where: { id: printCopies[0].id },
    data: {
      status: 'Sold',
      paymentStatus: 'Paid',
      displayStatus: 'SOLD — PAID',
      buyerId: clients[0].id,
      amountPaid: 50000,
      amountDue: 0,
      invoiceNumber: 'INV-2024-001',
    },
  })

  const sale1 = await prisma.sale.create({
    data: {
      buyerId: clients[0].id,
      artworkId: artworks[0].id,
      editionId: editions[0].id,
      printCopyId: printCopies[0].id,
      listPrice: 50000,
      discountAmount: 0,
      finalPrice: 50000,
      amountPaid: 50000,
      amountDue: 0,
      paymentStatus: 'Paid',
      paymentMethod: 'Bank Transfer',
      invoiceNumber: 'INV-2024-001',
      deliveryStatus: 'delivered',
      soldDate: new Date('2024-11-15'),
    },
  })

  await prisma.payment.create({
    data: {
      saleId: sale1.id,
      amount: 50000,
      paymentMethod: 'Bank Transfer',
      paymentDate: new Date('2024-11-15'),
    },
  })

  // Sale 2: Sita Rai bought KWS 2/50 - PARTIAL
  await prisma.printCopy.update({
    where: { id: printCopies[1].id },
    data: {
      status: 'Sold',
      paymentStatus: 'Partial',
      displayStatus: 'SOLD — PARTIAL',
      buyerId: clients[1].id,
      amountPaid: 20000,
      amountDue: 30000,
      invoiceNumber: 'INV-2024-002',
    },
  })

  const sale2 = await prisma.sale.create({
    data: {
      buyerId: clients[1].id,
      artworkId: artworks[0].id,
      editionId: editions[0].id,
      printCopyId: printCopies[1].id,
      listPrice: 50000,
      discountAmount: 0,
      finalPrice: 50000,
      amountPaid: 20000,
      amountDue: 30000,
      paymentStatus: 'Partial',
      paymentMethod: 'Cash',
      invoiceNumber: 'INV-2024-002',
      deliveryStatus: 'pending',
      soldDate: new Date('2024-12-01'),
    },
  })

  await prisma.payment.create({
    data: {
      saleId: sale2.id,
      amount: 20000,
      paymentMethod: 'Cash',
      paymentDate: new Date('2024-12-01'),
    },
  })

  // Sale 3: Himalayan Bank bought HD 1/30 - PAID with discount
  await prisma.printCopy.update({
    where: { id: printCopies[10].id }, // HD 1/30
    data: {
      status: 'Sold',
      paymentStatus: 'Paid',
      displayStatus: 'SOLD — PAID',
      buyerId: clients[3].id,
      discountAmount: 7500,
      finalPrice: 67500,
      amountPaid: 67500,
      amountDue: 0,
      invoiceNumber: 'INV-2024-003',
    },
  })

  const sale3 = await prisma.sale.create({
    data: {
      buyerId: clients[3].id,
      artworkId: artworks[1].id,
      editionId: editions[1].id,
      printCopyId: printCopies[10].id,
      listPrice: 75000,
      discountAmount: 7500,
      finalPrice: 67500,
      amountPaid: 67500,
      amountDue: 0,
      paymentStatus: 'Paid',
      paymentMethod: 'Bank Transfer',
      invoiceNumber: 'INV-2024-003',
      deliveryStatus: 'delivered',
      soldDate: new Date('2024-10-20'),
    },
  })

  await prisma.payment.create({
    data: {
      saleId: sale3.id,
      amount: 67500,
      paymentMethod: 'Bank Transfer',
      paymentDate: new Date('2024-10-20'),
    },
  })

  await prisma.discount.create({
    data: {
      artworkId: artworks[1].id,
      printCopyId: printCopies[10].id,
      buyerId: clients[3].id,
      listPrice: 75000,
      discountAmount: 7500,
      discountPercentage: 10,
      finalPrice: 67500,
      reason: 'Sponsor discount - Corporate relationship',
      approvalNote: 'Approved by director for sponsor program',
      date: new Date('2024-10-20'),
    },
  })

  // Gift 1: Kantipur Media Group received KWS 3/50
  await prisma.printCopy.update({
    where: { id: printCopies[2].id },
    data: {
      status: 'Gifted',
      paymentStatus: 'Not Applicable',
      displayStatus: 'GIFTED',
      giftId: 'gift-1',
    },
  })

  const gift1 = await prisma.gift.create({
    data: {
      recipientId: clients[2].id,
      artworkId: artworks[0].id,
      editionId: editions[0].id,
      printCopyId: printCopies[2].id,
      reason: 'PR Gift',
      estimatedValue: 50000,
      giftDate: new Date('2024-11-01'),
      certificateIssued: true,
      notes: 'Gifted for media coverage of exhibition',
    },
  })

  await prisma.printCopy.update({
    where: { id: printCopies[2].id },
    data: { giftId: gift1.id },
  })

  // Gift 2: Anita Gurung received SLP 1/40
  await prisma.printCopy.update({
    where: { id: printCopies[20].id },
    data: {
      status: 'Gifted',
      paymentStatus: 'Not Applicable',
      displayStatus: 'GIFTED',
    },
  })

  const gift2 = await prisma.gift.create({
    data: {
      recipientId: clients[4].id,
      artworkId: artworks[2].id,
      editionId: editions[2].id,
      printCopyId: printCopies[20].id,
      reason: 'Family Gift',
      estimatedValue: 35000,
      giftDate: new Date('2024-09-15'),
      certificateIssued: true,
    },
  })

  await prisma.printCopy.update({
    where: { id: printCopies[20].id },
    data: { giftId: gift2.id },
  })

  // Reservation: KWS 4/50 reserved by Prakash Thapa (lead)
  await prisma.printCopy.update({
    where: { id: printCopies[3].id },
    data: {
      status: 'Reserved',
      paymentStatus: 'Not Applicable',
      displayStatus: 'RESERVED',
      reservedBy: 'Prakash Thapa',
      reservationDate: new Date('2024-12-10'),
      reservationExpiry: new Date('2024-12-31'),
    },
  })

  await prisma.reservation.create({
    data: {
      printCopyId: printCopies[3].id,
      reservedBy: 'Prakash Thapa',
      reservationDate: new Date('2024-12-10'),
      expectedPaymentDate: new Date('2024-12-25'),
      expiryDate: new Date('2024-12-31'),
      status: 'active',
      notes: 'Reserved after gallery visit, needs to arrange payment',
    },
  })

  // Update client totals
  await prisma.client.update({
    where: { id: clients[0].id },
    data: { totalPurchases: 1, totalPaid: 50000 },
  })
  await prisma.client.update({
    where: { id: clients[1].id },
    data: { totalPurchases: 1, totalPaid: 20000, totalUnpaid: 30000 },
  })
  await prisma.client.update({
    where: { id: clients[2].id },
    data: { totalGiftsReceived: 1 },
  })
  await prisma.client.update({
    where: { id: clients[3].id },
    data: { totalPurchases: 1, totalPaid: 67500 },
  })
  await prisma.client.update({
    where: { id: clients[4].id },
    data: { totalGiftsReceived: 1 },
  })

  // Create Invoices
  await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2024-001',
      saleId: sale1.id,
      buyerName: 'Ram Sharma',
      buyerEmail: 'ram.sharma@gmail.com',
      buyerAddress: 'Lazimpat, Kathmandu',
      artworkTitle: 'Kathmandu Window Series',
      printNumber: '1/50',
      listPrice: 50000,
      finalPrice: 50000,
      issueDate: new Date('2024-11-15'),
      status: 'paid',
    },
  })

  await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2024-002',
      saleId: sale2.id,
      buyerName: 'Sita Rai',
      buyerEmail: 'sita.rai@outlook.com',
      buyerAddress: 'Baluwatar, Kathmandu',
      artworkTitle: 'Kathmandu Window Series',
      printNumber: '2/50',
      listPrice: 50000,
      finalPrice: 50000,
      issueDate: new Date('2024-12-01'),
      status: 'partial',
    },
  })

  await prisma.invoice.create({
    data: {
      invoiceNumber: 'INV-2024-003',
      saleId: sale3.id,
      buyerName: 'Himalayan Bank Ltd',
      buyerEmail: 'culture@himalayanbank.com',
      buyerAddress: 'Kamalpokhari, Kathmandu',
      artworkTitle: 'Himalayan Dawn',
      printNumber: '1/30',
      listPrice: 75000,
      discountAmount: 7500,
      finalPrice: 67500,
      issueDate: new Date('2024-10-20'),
      status: 'paid',
    },
  })

  // Create Certificates
  await prisma.certificate.create({
    data: {
      certificateNumber: 'CERT-2024-001',
      artworkId: artworks[0].id,
      printCopyId: printCopies[0].id,
      ownerName: 'Ram Sharma',
      ownerEmail: 'ram.sharma@gmail.com',
      artworkTitle: 'Kathmandu Window Series',
      artistName: 'Ram Bahadur',
      printNumber: '1/50',
      editionSize: 50,
      medium: 'Archival Ink on Hahnemühle Paper',
      issueDate: new Date('2024-11-15'),
    },
  })

  await prisma.certificate.create({
    data: {
      certificateNumber: 'CERT-2024-002',
      artworkId: artworks[0].id,
      printCopyId: printCopies[2].id,
      ownerName: 'Kantipur Media Group',
      ownerEmail: 'art@kantipur.com',
      artworkTitle: 'Kathmandu Window Series',
      artistName: 'Ram Bahadur',
      printNumber: '3/50',
      editionSize: 50,
      medium: 'Archival Ink on Hahnemühle Paper',
      issueDate: new Date('2024-11-01'),
    },
  })

  // Create Monthly Report for November 2024
  await prisma.monthlyReport.create({
    data: {
      year: 2024,
      month: 11,
      totalRevenue: 50000,
      totalPaid: 50000,
      totalUnpaid: 0,
      totalPartial: 0,
      totalSalesCount: 1,
      totalGiftedValue: 50000,
      totalDiscountGiven: 0,
      artworksSold: 1,
      artworksGifted: 1,
      pendingPayments: 0,
    },
  })

  // Create Monthly Report for December 2024
  await prisma.monthlyReport.create({
    data: {
      year: 2024,
      month: 12,
      totalRevenue: 50000,
      totalPaid: 20000,
      totalUnpaid: 30000,
      totalPartial: 20000,
      totalSalesCount: 1,
      totalGiftedValue: 0,
      totalDiscountGiven: 0,
      artworksSold: 1,
      artworksGifted: 0,
      pendingPayments: 1,
    },
  })

  // Create Yearly Report for 2024
  await prisma.yearlyReport.create({
    data: {
      year: 2024,
      totalRevenue: 167500,
      totalPaid: 137500,
      totalUnpaid: 30000,
      totalGiftedValue: 85000,
      totalDiscountValue: 7500,
      artworksSold: 3,
      artworksGifted: 2,
      averageSalePrice: 55833.33,
      unsoldInventoryValue: 1925000,
    },
  })

  console.log('✅ Seed completed successfully!')
  console.log(`   - ${artworks.length} artworks`)
  console.log(`   - ${printCopies.length} print copies`)
  console.log(`   - ${clients.length} clients`)
  console.log(`   - ${leads.length} leads`)
  console.log(`   - 3 sales, 2 gifts, 1 reservation, 1 discount`)
  console.log(`   - 3 invoices, 2 certificates`)
  console.log(`   - 2 monthly reports, 1 yearly report`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
