import { NextRequest, NextResponse } from 'next/server'
import { verifyAccessToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const token = request.cookies.get('access_token')?.value
  if (!token) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  let user
  try {
    user = await verifyAccessToken(token)
  } catch {
    return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
  }

  if (user.role !== 'SUPERADMIN') {
    return NextResponse.json({ error: 'Sin autorización' }, { status: 403 })
  }

  const { id } = await params
  const vehicleId = Number(id)
  const { driverId } = await request.json()

  if (!driverId) {
    return NextResponse.json({ error: 'driverId es requerido' }, { status: 400 })
  }

  try {
    const vehicle = await prisma.transport.update({
      where: { id: vehicleId },
      data: { driverId: Number(driverId) },
      include: { driver: true },
    })

    return NextResponse.json({ vehicle })
  } catch (error: unknown) {
    if ((error as { code?: string }).code === 'P2002') {
      return NextResponse.json({ error: 'Este conductor ya tiene un vehículo asignado' }, { status: 409 })
    }
    console.error('Assign error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
