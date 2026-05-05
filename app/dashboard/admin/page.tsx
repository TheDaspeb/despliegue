import { getUser } from '@/lib/getUser'
import { prisma } from '@/lib/prisma'
import DashboardHeader from '@/components/DashboardHeader'
import Link from 'next/link'

const roleColors: Record<string, string> = {
  USER: 'bg-gray-100 text-gray-700',
  DRIVER: 'bg-blue-100 text-blue-700',
  SUPERADMIN: 'bg-purple-100 text-purple-700',
}

export default async function AdminPage() {
  await getUser(['SUPERADMIN'])

  const [users, drivers, vehicles] = await Promise.all([
    prisma.user.findMany({
      select: { id: true, name: true, lastName: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.driver.findMany({
      include: { transport: { select: { plate: true, route: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.transport.findMany({
      include: { driver: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    }),
  ])

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader title="Administración" backHref="/dashboard" backLabel="Dashboard" />

      <main className="max-w-5xl mx-auto p-8 space-y-8">

        {/* Acciones rápidas */}
        <div className="grid grid-cols-3 gap-4">
          <Link href="/dashboard/admin/vehicles/new"
            className="bg-blue-600 text-white rounded-xl p-5 text-center hover:bg-blue-700 transition">
            <p className="text-2xl mb-1">🚌</p>
            <p className="font-semibold text-sm">Crear Vehículo</p>
          </Link>
          <Link href="/dashboard/admin/drivers/new"
            className="bg-indigo-600 text-white rounded-xl p-5 text-center hover:bg-indigo-700 transition">
            <p className="text-2xl mb-1">👤</p>
            <p className="font-semibold text-sm">Crear Conductor</p>
          </Link>
          <Link href="/dashboard/admin/assign"
            className="bg-purple-600 text-white rounded-xl p-5 text-center hover:bg-purple-700 transition">
            <p className="text-2xl mb-1">🔗</p>
            <p className="font-semibold text-sm">Asociar Vehículo</p>
          </Link>
        </div>

        {/* Usuarios */}
        <section>
          <h2 className="text-base font-semibold text-gray-800 mb-3">Usuarios ({users.length})</h2>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Nombre</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Rol</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Registro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900">{u.name} {u.lastName}</td>
                    <td className="px-4 py-3 text-gray-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${roleColors[u.role]}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(u.createdAt).toLocaleDateString('es-CO')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <p className="text-center py-6 text-gray-400 text-sm">No hay usuarios.</p>
            )}
          </div>
        </section>

        {/* Conductores */}
        <section>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-base font-semibold text-gray-800">Conductores ({drivers.length})</h2>
            <Link href="/dashboard/admin/drivers/new" className="text-sm text-blue-600 hover:underline">+ Nuevo</Link>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Nombre</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Documento</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Teléfono</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Vehículo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {drivers.map((d) => (
                  <tr key={d.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-900">{d.name}</td>
                    <td className="px-4 py-3 text-gray-600">{d.document}</td>
                    <td className="px-4 py-3 text-gray-600">{d.phone ?? '—'}</td>
                    <td className="px-4 py-3">
                      {d.transport ? (
                        <span className="text-blue-700 font-medium">
                          {d.transport.plate} · {d.transport.route}
                        </span>
                      ) : (
                        <Link href="/dashboard/admin/assign" className="text-amber-500 hover:underline text-xs">
                          Sin asignar → Asignar
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {drivers.length === 0 && (
              <p className="text-center py-6 text-gray-400 text-sm">No hay conductores.</p>
            )}
          </div>
        </section>

        {/* Vehículos */}
        <section>
          <div className="flex justify-between items-center mb-3">
            <h2 className="text-base font-semibold text-gray-800">Vehículos ({vehicles.length})</h2>
            <Link href="/dashboard/admin/vehicles/new" className="text-sm text-blue-600 hover:underline">+ Nuevo</Link>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Placa</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Tipo</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Ruta</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Cap.</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Conductor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {vehicles.map((v) => (
                  <tr key={v.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">{v.plate}</td>
                    <td className="px-4 py-3 text-gray-600">{v.type}</td>
                    <td className="px-4 py-3 text-gray-600">{v.route}</td>
                    <td className="px-4 py-3 text-gray-600">{v.capacity}</td>
                    <td className="px-4 py-3">
                      {v.driver ? (
                        <span className="text-blue-700 font-medium">{v.driver.name}</span>
                      ) : (
                        <Link href="/dashboard/admin/assign" className="text-amber-500 hover:underline text-xs">
                          Sin conductor → Asignar
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {vehicles.length === 0 && (
              <p className="text-center py-6 text-gray-400 text-sm">No hay vehículos.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
