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

  const drivers = await prisma.driver.findMany({
    include: { transport: { select: { id: true, plate: true, route: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ drivers })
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
    const { name, document, phone } = await request.json()

    if (!name || !document) {
      return NextResponse.json({ error: 'Nombre y documento son requeridos' }, { status: 400 })
    }

    const driver = await prisma.driver.create({
      data: { name, document, phone: phone || null },
    })

    return NextResponse.json({ driver }, { status: 201 })
  } catch (error: unknown) {
    if ((error as { code?: string }).code === 'P2002') {
      return NextResponse.json({ error: 'El documento ya está registrado' }, { status: 409 })
    }
    console.error('Create driver error:', error)
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 })
  }
}
