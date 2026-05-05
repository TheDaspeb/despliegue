import { getUser } from '@/lib/getUser'
import { prisma } from '@/lib/prisma'
import DashboardHeader from '@/components/DashboardHeader'
import AssignForm from './AssignForm'
import Link from 'next/link'

export default async function AssignPage() {
  await getUser(['SUPERADMIN'])

  const [vehicles, drivers] = await Promise.all([
    prisma.transport.findMany({
      where: { driverId: null },
      orderBy: { plate: 'asc' },
    }),
    prisma.driver.findMany({
      where: { transport: null },
      orderBy: { name: 'asc' },
    }),
  ])

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader title="Asociar Vehículo — Conductor" backHref="/dashboard/admin" backLabel="Admin" />

      <main className="max-w-2xl mx-auto p-8">
        {vehicles.length === 0 || drivers.length === 0 ? (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 text-center">
            <p className="text-amber-700 font-medium mb-1">No hay disponibles para asociar</p>
            <p className="text-amber-600 text-sm">
              {vehicles.length === 0 && 'No hay vehículos sin conductor. '}
              {drivers.length === 0 && 'No hay conductores sin vehículo.'}
            </p>
            <div className="flex gap-3 justify-center mt-4">
              <Link href="/dashboard/admin/vehicles/new" className="text-sm text-blue-600 hover:underline">
                + Crear vehículo
              </Link>
              <Link href="/dashboard/admin/drivers/new" className="text-sm text-blue-600 hover:underline">
                + Crear conductor
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 p-8">
            <p className="text-gray-500 text-sm mb-6">
              Selecciona un vehículo sin conductor y un conductor sin vehículo para asociarlos.
            </p>
            <AssignForm vehicles={vehicles} drivers={drivers} />
          </div>
        )}
      </main>
    </div>
  )
}
