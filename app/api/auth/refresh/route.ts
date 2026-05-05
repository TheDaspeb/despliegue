import { NextRequest, NextResponse } from 'next/server'
import { verifyRefreshToken, signAccessToken, signRefreshToken } from '@/lib/auth'
import type { UserRole } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  const refreshToken = request.cookies.get('refresh_token')?.value

  if (!refreshToken) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
  }

  try {
    const payload = await verifyRefreshToken(refreshToken)

    const user = await prisma.user.findUnique({ where: { id: payload.id } })
    if (!user || user.refreshToken !== refreshToken) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 })
    }

    const tokenPayload = { id: user.id, email: user.email, role: user.role as UserRole }
    const newAccessToken = await signAccessToken(tokenPayload)
    const newRefreshToken = await signRefreshToken(tokenPayload)

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: newRefreshToken },
    })

    const isProd = process.env.NODE_ENV === 'production'
    const response = NextResponse.json({ ok: true })

    response.cookies.set('access_token', newAccessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      maxAge: 60 * 15,
      path: '/',
    })

    response.cookies.set('refresh_token', newRefreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    })

    return response
  } catch {
    return NextResponse.json({ error: 'Token inválido o expirado' }, { status: 401 })
  }
}
