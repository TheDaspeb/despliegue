'use client'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import LogoutButton from './LogoutButton'

const roleLabels: Record<string, string> = {
  USER: 'Usuario',
  DRIVER: 'Conductor',
  SUPERADMIN: 'Super Admin',
}

type Props = {
  title: string
  backHref?: string
  backLabel?: string
}

export default function DashboardHeader({ title, backHref, backLabel = 'Volver' }: Props) {
  const { user } = useAuth()

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
      <div className="flex items-center gap-3">
        {backHref && (
          <Link href={backHref} className="text-gray-400 hover:text-gray-600 text-sm transition">
            ← {backLabel}
          </Link>
        )}
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        {user && (
          <div className="text-sm text-gray-600 hidden sm:block">
            <span>{user.email}</span>
            {' — '}
            <span className="font-medium text-blue-600">{roleLabels[user.role] ?? user.role}</span>
          </div>
        )}
        <LogoutButton />
      </div>
    </header>
  )
}
