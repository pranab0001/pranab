import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  status: string
  size?: 'sm' | 'md' | 'lg'
}

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-sm',
  }

  const getColorClass = (s: string) => {
    const map: Record<string, string> = {
      'AVAILABLE': 'bg-green-50 text-green-700 border-green-200',
      'RESERVED': 'bg-blue-50 text-blue-700 border-blue-200',
      'SOLD — PAID': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      'SOLD — UNPAID': 'bg-red-50 text-red-700 border-red-200',
      'SOLD — PARTIAL': 'bg-amber-50 text-amber-700 border-amber-200',
      'GIFTED': 'bg-purple-50 text-purple-700 border-purple-200',
      'DISCOUNTED': 'bg-orange-50 text-orange-700 border-orange-200',
      'DAMAGED': 'bg-gray-50 text-gray-700 border-gray-200',
      'Available': 'bg-green-50 text-green-700 border-green-200',
      'Reserved': 'bg-blue-50 text-blue-700 border-blue-200',
      'Sold': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      'Gifted': 'bg-purple-50 text-purple-700 border-purple-200',
      'Damaged': 'bg-gray-50 text-gray-700 border-gray-200',
      'Paid': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      'Unpaid': 'bg-red-50 text-red-700 border-red-200',
      'Partial': 'bg-amber-50 text-amber-700 border-amber-200',
      'Not Applicable': 'bg-gray-50 text-gray-700 border-gray-200',
      'New': 'bg-blue-50 text-blue-700 border-blue-200',
      'Contacted': 'bg-yellow-50 text-yellow-700 border-yellow-200',
      'Interested': 'bg-green-50 text-green-700 border-green-200',
      'Negotiating': 'bg-purple-50 text-purple-700 border-purple-200',
      'Won': 'bg-emerald-50 text-emerald-700 border-emerald-200',
      'Lost': 'bg-gray-50 text-gray-700 border-gray-200',
      'active': 'bg-blue-50 text-blue-700 border-blue-200',
      'pending': 'bg-amber-50 text-amber-700 border-amber-200',
      'draft': 'bg-gray-50 text-gray-700 border-gray-200',
      'delivered': 'bg-green-50 text-green-700 border-green-200',
    }
    return map[s] || 'bg-gray-50 text-gray-700 border-gray-200'
  }

  return (
    <span className={cn(
      'inline-flex items-center rounded-full border font-medium',
      sizeClasses[size],
      getColorClass(status)
    )}>
      {status}
    </span>
  )
}
