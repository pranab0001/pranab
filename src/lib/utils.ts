import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number | string | null | undefined): string {
  if (amount === null || amount === undefined) return 'NPR 0'
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  return new Intl.NumberFormat('en-NP', {
    style: 'currency',
    currency: 'NPR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num)
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '-'
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-NP', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return '-'
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-NP', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    'AVAILABLE': 'bg-green-100 text-green-800 border-green-200',
    'RESERVED': 'bg-blue-100 text-blue-800 border-blue-200',
    'SOLD — PAID': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'SOLD — UNPAID': 'bg-red-100 text-red-800 border-red-200',
    'SOLD — PARTIAL': 'bg-amber-100 text-amber-800 border-amber-200',
    'GIFTED': 'bg-purple-100 text-purple-800 border-purple-200',
    'DISCOUNTED': 'bg-orange-100 text-orange-800 border-orange-200',
    'DAMAGED': 'bg-gray-100 text-gray-800 border-gray-200',
    'Available': 'bg-green-100 text-green-800 border-green-200',
    'Reserved': 'bg-blue-100 text-blue-800 border-blue-200',
    'Sold': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Gifted': 'bg-purple-100 text-purple-800 border-purple-200',
    'Damaged': 'bg-gray-100 text-gray-800 border-gray-200',
    'Paid': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Unpaid': 'bg-red-100 text-red-800 border-red-200',
    'Partial': 'bg-amber-100 text-amber-800 border-amber-200',
    'New': 'bg-blue-100 text-blue-800 border-blue-200',
    'Contacted': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'Interested': 'bg-green-100 text-green-800 border-green-200',
    'Negotiating': 'bg-purple-100 text-purple-800 border-purple-200',
    'Won': 'bg-emerald-100 text-emerald-800 border-emerald-200',
    'Lost': 'bg-gray-100 text-gray-800 border-gray-200',
  }
  return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200'
}

export function getPaymentStatusColor(status: string): string {
  const colors: Record<string, string> = {
    'Paid': 'bg-emerald-100 text-emerald-800',
    'Unpaid': 'bg-red-100 text-red-800',
    'Partial': 'bg-amber-100 text-amber-800',
    'Not Applicable': 'bg-gray-100 text-gray-800',
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}
