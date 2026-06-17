export interface DashboardStats {
  totalSalesThisMonth: number
  totalSalesThisYear: number
  totalPaidAmount: number
  totalUnpaidAmount: number
  totalPartialPayments: number
  totalGiftedValue: number
  totalDiscountsGiven: number
  artworksSold: number
  artworksGifted: number
  reservedCopies: number
  pendingPayments: number
  availableInventory: number
  bestSellingArtworks: { title: string; count: number; revenue: number }[]
  topCollectors: { name: string; totalPaid: number; purchases: number }[]
  recentSales: RecentSale[]
  recentGifts: RecentGift[]
  followUpLeads: FollowUpLead[]
}

export interface RecentSale {
  id: string
  artworkTitle: string
  printNumber: string
  buyerName: string
  finalPrice: number
  paymentStatus: string
  soldDate: Date
}

export interface RecentGift {
  id: string
  artworkTitle: string
  printNumber: string
  recipientName: string
  estimatedValue: number
  giftDate: Date
  reason: string
}

export interface FollowUpLead {
  id: string
  name: string
  interestedArtwork: string
  followUpDate: Date
  status: string
  budget: number | null
}

export interface ArtworkWithStats {
  id: string
  title: string
  artistName: string
  artworkCode: string
  seriesName: string | null
  year: number | null
  image: string | null
  printType: string
  editionSize: number
  basePrice: number
  status: string
  copiesAvailable: number
  copiesSold: number
  copiesGifted: number
  copiesReserved: number
  totalRevenue: number
  pendingPaymentAmount: number
}

export interface PrintCopyWithDetails {
  id: string
  artworkId: string
  artworkTitle: string
  artworkImage: string | null
  editionName: string | null
  printNumber: string
  copyType: string
  status: string
  paymentStatus: string
  displayStatus: string
  listPrice: number
  discountAmount: number
  finalPrice: number
  amountPaid: number
  amountDue: number
  buyerName: string | null
  buyerId: string | null
  leadName: string | null
  certificateNumber: string | null
  invoiceNumber: string | null
  reservedBy: string | null
  reservationDate: Date | null
  reservationExpiry: Date | null
  notes: string | null
}

export interface ClientWithStats {
  id: string
  name: string
  phone: string | null
  email: string | null
  company: string | null
  address: string | null
  collectorType: string
  totalPurchases: number
  totalPaid: number
  totalUnpaid: number
  totalGiftsReceived: number
  notes: string | null
  createdAt: Date
}

export interface LeadWithDetails {
  id: string
  name: string
  phone: string | null
  email: string | null
  company: string | null
  source: string | null
  interestedArtworkTitle: string | null
  interestedPrintNumber: string | null
  budget: number | null
  followUpDate: Date | null
  status: string
  notes: string | null
  createdAt: Date
  activityCount: number
}

export interface SaleWithDetails {
  id: string
  buyerName: string
  buyerId: string
  artworkTitle: string
  artworkId: string
  editionName: string | null
  printNumber: string
  printCopyId: string
  listPrice: number
  discountAmount: number
  finalPrice: number
  amountPaid: number
  amountDue: number
  paymentStatus: string
  paymentMethod: string | null
  invoiceNumber: string | null
  deliveryStatus: string
  soldDate: Date
  notes: string | null
}

export interface MonthlyReportData {
  year: number
  month: number
  totalRevenue: number
  totalPaid: number
  totalUnpaid: number
  totalPartial: number
  totalSalesCount: number
  totalGiftedValue: number
  totalDiscountGiven: number
  artworksSold: number
  artworksGifted: number
  pendingPayments: number
}

export interface YearlyReportData {
  year: number
  totalRevenue: number
  totalPaid: number
  totalUnpaid: number
  totalGiftedValue: number
  totalDiscountValue: number
  artworksSold: number
  artworksGifted: number
  averageSalePrice: number
  unsoldInventoryValue: number
}
