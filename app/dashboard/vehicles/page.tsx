import { getUser } from '@/lib/getUser'
import { prisma } from '@/lib/prisma'
import DashboardHeader from '@/components/DashboardHeader'
import RoleGuard from '@/components/RoleGuard'
import Link from 'next/link'

export default async function VehiclesPage() {
  await getUser() // protección — redirige si no autenticado

  const vehicles = await prisma.transport.findMany({
    include: { driver: { select: { name: true, document: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader title="Vehículos" backHref="/dashboard" backLabel="Dashboard" />

      <main className="max-w-5xl mx-auto p-8">
        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-500 text-sm">{vehicles.length} vehículo(s) registrado(s)</p>

          {/* RoleGuard en cliente evita un flash incorrecto del botón */}
          <RoleGuard roles={['SUPERADMIN']}>
            <Link
              href="/dashboard/admin/vehicles/new"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
            >
              + Nuevo vehículo
            </Link>
          </RoleGuard>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vehicles.map((v) => (
            <div key={v.id} className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                  {v.type}
                </span>
                <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                  v.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {v.isActive ? 'Activo' : 'Inactivo'}
                </span>
              </div>

              <p className="font-bold text-gray-900 text-lg mb-1">{v.plate}</p>
              <p className="text-sm text-gray-500 mb-1">
                Ruta: <span className="text-gray-700 font-medium">{v.route}</span>
              </p>
              <p className="text-sm text-gray-500 mb-3">
                Capacidad: <span className="text-gray-700 font-medium">{v.capacity} personas</span>
              </p>

              <div className="border-t border-gray-100 pt-3">
                {v.driver ? (
                  <p className="text-sm text-gray-500">
                    Conductor: <span className="text-gray-700 font-medium">{v.driver.name}</span>
                  </p>
                ) : (
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-amber-600">Sin conductor</p>
                    <RoleGuard roles={['SUPERADMIN']}>
                      <Link href="/dashboard/admin/assign" className="text-xs text-blue-600 hover:underline">
                        Asignar
                      </Link>
                    </RoleGuard>
                  </div>
                )}
              </div>
            </div>
          ))}

          {vehicles.length === 0 && (
            <div className="col-span-3 text-center py-16 text-gray-400 text-sm">
              No hay vehículos registrados aún.
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
