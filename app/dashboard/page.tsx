import { getUser } from '@/lib/getUser'
import DashboardHeader from '@/components/DashboardHeader'
import RoleGuard from '@/components/RoleGuard'
import Link from 'next/link'

type NavCard = {
  href: string
  title: string
  description: string
  color: string
  roles: ('USER' | 'DRIVER' | 'SUPERADMIN')[]
}

const NAV_CARDS: NavCard[] = [
  {
    href: '/dashboard/vehicles',
    title: 'Selección de Vehículo',
    description: 'Consulta y selecciona los vehículos disponibles',
    color: 'bg-blue-50 border-blue-200 hover:bg-blue-100',
    roles: ['USER', 'DRIVER', 'SUPERADMIN'],
  },
  {
    href: '/dashboard/routes',
    title: 'Ver Rutas',
    description: 'Visualiza todas las rutas activas y sus conductores',
    color: 'bg-teal-50 border-teal-200 hover:bg-teal-100',
    roles: ['USER', 'DRIVER', 'SUPERADMIN'],
  },
  {
    href: '/dashboard/driver',
    title: 'Panel de Conductor',
    description: 'Gestión de transportes y operaciones del conductor',
    color: 'bg-indigo-50 border-indigo-200 hover:bg-indigo-100',
    roles: ['DRIVER', 'SUPERADMIN'],
  },
  {
    href: '/dashboard/admin',
    title: 'Administración',
    description: 'Crear vehículos, conductores y gestionar el sistema',
    color: 'bg-purple-50 border-purple-200 hover:bg-purple-100',
    roles: ['SUPERADMIN'],
  },
]

export default async function DashboardPage() {
  const user = await getUser()
  const visibleCards = NAV_CARDS.filter((c) => c.roles.includes(user.role))

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader title="Dashboard" />

      <main className="max-w-4xl mx-auto p-8">
        <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
          <p className="text-gray-500 text-sm">
            Tienes acceso como <strong className="text-gray-800">{user.role}</strong>.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {visibleCards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className={`block border rounded-xl p-5 transition ${card.color}`}
            >
              <h3 className="font-semibold text-gray-800 mb-1">{card.title}</h3>
              <p className="text-gray-500 text-sm">{card.description}</p>
            </Link>
          ))}
        </div>

        {/* Acceso rápido admin — solo visible para SUPERADMIN en el cliente */}
        <RoleGuard roles={['SUPERADMIN']}>
          <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-xl">
            <p className="text-xs text-purple-600 font-medium mb-2">Acciones rápidas de administración</p>
            <div className="flex gap-3 flex-wrap">
              <Link href="/dashboard/admin/vehicles/new" className="text-sm text-purple-700 hover:underline">+ Vehículo</Link>
              <Link href="/dashboard/admin/drivers/new" className="text-sm text-purple-700 hover:underline">+ Conductor</Link>
              <Link href="/dashboard/admin/assign" className="text-sm text-purple-700 hover:underline">Asociar</Link>
            </div>
          </div>
        </RoleGuard>
      </main>
    </div>
  )
}
