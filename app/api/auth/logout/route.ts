import { NextRequest, NextResponse } from 'next/server'
import { verifyRefreshToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  const refreshToken = request.cookies.get('refresh_token')?.value

  if (refreshToken) {
    try {
      const payload = await verifyRefreshToken(refreshToken)
      await prisma.user.update({
        where: { id: payload.id },
        data: { refreshToken: null },
      })
    } catch {
      // token inválido — igual borramos las cookies
    }
  }

  const response = NextResponse.json({ message: 'Sesión cerrada' })
  response.headers.set('Cache-Control', 'no-store')
  response.cookies.set('access_token', '', { maxAge: 0, path: '/' })
  response.cookies.set('refresh_token', '', { maxAge: 0, path: '/' })
  return response
}
