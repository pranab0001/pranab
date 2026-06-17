'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Image,
  Copy,
  Users,
  UserPlus,
  ShoppingCart,
  CreditCard,
  Gift,
  Tag,
  Calendar,
  FileText,
  Award,
  BarChart3,
  Settings,
  ChevronRight,
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Artworks', href: '/artworks', icon: Image },
  { name: 'Print Copies', href: '/copies', icon: Copy },
  { name: 'Leads', href: '/leads', icon: UserPlus },
  { name: 'Clients', href: '/clients', icon: Users },
  { name: 'Sales', href: '/sales', icon: ShoppingCart },
  { name: 'Payments', href: '/payments', icon: CreditCard },
  { name: 'Gifts', href: '/gifts', icon: Gift },
  { name: 'Discounts', href: '/discounts', icon: Tag },
  { name: 'Reservations', href: '/reservations', icon: Calendar },
  { name: 'Invoices', href: '/invoices', icon: FileText },
  { name: 'Certificates', href: '/certificates', icon: Award },
  { name: 'Reports', href: '/reports/monthly', icon: BarChart3, subItems: [
    { name: 'Monthly', href: '/reports/monthly' },
    { name: 'Yearly', href: '/reports/yearly' },
  ]},
  { name: 'Settings', href: '/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen">
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
            <Image className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-gray-900 leading-tight">Art Sales</h1>
            <p className="text-xs text-gray-500">CRM</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
          const Icon = item.icon

          return (
            <div key={item.name}>
              <Link
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="flex-1">{item.name}</span>
                {item.subItems && (
                  <ChevronRight className="w-3 h-3" />
                )}
              </Link>

              {item.subItems && isActive && (
                <div className="ml-8 mt-1 space-y-1">
                  {item.subItems.map((sub) => (
                    <Link
                      key={sub.name}
                      href={sub.href}
                      className={cn(
                        'flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors',
                        pathname === sub.href
                          ? 'bg-gray-100 text-gray-900 font-medium'
                          : 'text-gray-500 hover:text-gray-900'
                      )}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                      {sub.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">
            A
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">Admin User</p>
            <p className="text-xs text-gray-500">admin@artsales.com</p>
          </div>
        </div>
      </div>
    </div>
  )
}
