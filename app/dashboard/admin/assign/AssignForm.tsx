'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

type Vehicle = { id: number; plate: string; route: string; type: string }
type Driver = { id: number; name: string; document: string }

export default function AssignForm({ vehicles, drivers }: { vehicles: Vehicle[]; drivers: Driver[] }) {
  const router = useRouter()
  const [vehicleId, setVehicleId] = useState('')
  const [driverId, setDriverId] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    const res = await fetch(`/api/vehicles/${vehicleId}/assign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ driverId: Number(driverId) }),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(data.error)
      return
    }

    setSuccess('Vehículo asociado al conductor correctamente.')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Vehículo (sin conductor)</label>
        <select
          value={vehicleId}
          onChange={(e) => setVehicleId(e.target.value)}
          required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Seleccionar vehículo...</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.plate} — {v.type} · Ruta: {v.route}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Conductor (sin vehículo)</label>
        <select
          value={driverId}
          onChange={(e) => setDriverId(e.target.value)}
          required
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Seleccionar conductor...</option>
          {drivers.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name} · Doc: {d.document}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
      )}
      {success && (
        <p className="text-green-700 text-sm bg-green-50 border border-green-200 rounded-lg px-3 py-2">{success}</p>
      )}

      <button
        type="submit"
        disabled={loading || !vehicleId || !driverId}
        className="w-full bg-purple-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-50 transition"
      >
        {loading ? 'Asociando...' : 'Asociar vehículo y conductor'}
      </button>
    </form>
  )
}
