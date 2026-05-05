import { getUser } from '@/lib/getUser'
import { prisma } from '@/lib/prisma'
import DashboardHeader from '@/components/DashboardHeader'
import Link from 'next/link'

export default async function DriverPage() {
  const user = await getUser(['DRIVER', 'SUPERADMIN'])

  const transports = await prisma.transport.findMany({
    where: { isActive: true },
    include: { driver: { select: { name: true, document: true, phone: true } } },
    orderBy: { route: 'asc' },
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader title="Panel de Conductor" backHref="/dashboard" backLabel="Dashboard" />

      <main className="max-w-4xl mx-auto p-8 space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-base font-semibold text-indigo-800 mb-1">Transportes activos</h2>
          <p className="text-gray-500 text-sm">{transports.length} vehículo(s) en operación</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {transports.map((t) => (
            <div key={t.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex justify-between items-start mb-3">
                <span className="font-bold text-gray-900">{t.plate}</span>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{t.type}</span>
              </div>
              <p className="text-sm text-gray-600 mb-1">Ruta: <span className="font-medium text-gray-800">{t.route}</span></p>
              <p className="text-sm text-gray-600 mb-3">Capacidad: <span className="font-medium">{t.capacity}</span></p>
              {t.driver && (
                <div className="border-t border-gray-100 pt-3 text-sm text-gray-500">
                  <p>Conductor: <span className="font-medium text-gray-800">{t.driver.name}</span></p>
                  {t.driver.phone && <p>Tel: {t.driver.phone}</p>}
                </div>
              )}
            </div>
          ))}
        </div>

        {transports.length === 0 && (
          <div className="text-center py-16 text-gray-400 text-sm">
            No hay transportes activos.{' '}
            {user.role === 'SUPERADMIN' && (
              <Link href="/dashboard/admin/vehicles/new" className="text-blue-600 hover:underline">
                Crear vehículo
              </Link>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
