import { NextRequest, NextResponse } from 'next/server'
import { verifyRefreshToken, signAccessToken, signRefreshToken } from '@/lib/auth'
import type { UserRole } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const redirectTo = searchParams.get('to') ?? '/dashboard'
  const refreshToken = request.cookies.get('refresh_token')?.value

  if (!refreshToken) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  try {
    const payload = await verifyRefreshToken(refreshToken)
    const user = await prisma.user.findUnique({ where: { id: payload.id } })

    if (!user || user.refreshToken !== refreshToken) {
      const res = NextResponse.redirect(new URL('/login', request.url))
      res.cookies.delete('refresh_token')
      return res
    }

    const tokenPayload = { id: user.id, email: user.email, role: user.role as UserRole }
    const newAccessToken = await signAccessToken(tokenPayload)
    const newRefreshToken = await signRefreshToken(tokenPayload)

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: newRefreshToken },
    })

    const isProd = process.env.NODE_ENV === 'production'
    const response = NextResponse.redirect(new URL(redirectTo, request.url))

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
    const res = NextResponse.redirect(new URL('/login', request.url))
    res.cookies.delete('access_token')
    res.cookies.delete('refresh_token')
    return res
  }
}
