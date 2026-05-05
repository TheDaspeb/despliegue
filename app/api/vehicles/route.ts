import { NextRequest, NextResponse } from 'next/server'
import { verifyAccessToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const token = request.cookies.get('access_token')?.value
  if (!token) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  try {
    await verifyAccessToken(token)
  } catch {
    return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
  }

  const vehicles = await prisma.transport.findMany({
    include: { driver: { select: { id: true, name: true, document: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ vehicles })
}

export async function POST(request: NextRequest) {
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

  try {
    const { type, plate, capacity, route } = await request.json()

    if (!type || !plate || !capacity || !route) {
      return NextResponse.json({ error: 'Todos los campos son requeridos' }, { status: 400 })
    }

    const vehicle = await prisma.transport.create({
      data: { type, plate, capacity: Number(capacity), route, isActive: true },
    })

    return NextResponse.json({ vehicle }, { status: 201 })
  } catch (error: unknown) {
    if ((error as { code?: string }).code === 'P2002') {
      return NextResponse.json({ error: 'La placa ya está registrada' }, { status: 409 })
    }
    console.error('Create vehicle error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
