import { getUser } from '@/lib/getUser'
import { prisma } from '@/lib/prisma'
import DashboardHeader from '@/components/DashboardHeader'

export default async function RoutesPage() {
  await getUser()

  const routes = await prisma.transport.findMany({
    where: { isActive: true },
    include: { driver: { select: { name: true, phone: true } } },
    orderBy: { route: 'asc' },
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader title="Rutas" backHref="/dashboard" backLabel="Dashboard" />

      <main className="max-w-4xl mx-auto p-8">
        <p className="text-gray-500 text-sm mb-6">{routes.length} ruta(s) activa(s)</p>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Ruta</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Vehículo</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Tipo</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Capacidad</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Conductor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {routes.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{r.route}</td>
                  <td className="px-4 py-3 text-gray-600">{r.plate}</td>
                  <td className="px-4 py-3 text-gray-600">{r.type}</td>
                  <td className="px-4 py-3 text-gray-600">{r.capacity}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {r.driver ? (
                      <>
                        {r.driver.name}
                        {r.driver.phone && (
                          <span className="text-gray-400 ml-1">· {r.driver.phone}</span>
                        )}
                      </>
                    ) : (
                      <span className="text-amber-500">Sin asignar</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {routes.length === 0 && (
            <p className="text-gray-400 text-sm text-center py-10">No hay rutas activas.</p>
          )}
        </div>
      </main>
    </div>
  )
}
