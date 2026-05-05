import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

const accessSecret = new TextEncoder().encode(process.env.JWT_ACCESS_SECRET!)

const PUBLIC_PATHS = ['/login', '/register']
const DRIVER_PATHS = ['/dashboard/driver']
const ADMIN_PATHS = ['/dashboard/admin']

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const accessToken = request.cookies.get('access_token')?.value
  const refreshToken = request.cookies.get('refresh_token')?.value

  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p))

  if (isPublic) {
    if (accessToken) {
      try {
        await jwtVerify(accessToken, accessSecret)
        return withNoStore(NextResponse.redirect(new URL('/dashboard', request.url)))
      } catch {
        // token expirado o inválido — dejar pasar al login
      }
    }
    return withNoStore(NextResponse.next())
  }

  // Rutas protegidas
  if (!accessToken && !refreshToken) {
    return withNoStore(NextResponse.redirect(new URL('/login', request.url)))
  }

  if (accessToken) {
    try {
      const { payload } = await jwtVerify(accessToken, accessSecret)
      const role = payload.role as string
      return checkRoleAndProceed(pathname, role, request)
    } catch {
      // access token expirado — intentar renovar con refresh token
    }
  }

  // Access token ausente o expirado — redirigir al endpoint de refresh
  if (refreshToken) {
    const url = new URL('/api/auth/refresh-redirect', request.url)
    url.searchParams.set('to', pathname)
    return withNoStore(NextResponse.redirect(url))
  }

  const response = NextResponse.redirect(new URL('/login', request.url))
  response.cookies.delete('access_token')
  response.cookies.delete('refresh_token')
  return withNoStore(response)
}

function checkRoleAndProceed(pathname: string, role: string, request: NextRequest) {
  if (ADMIN_PATHS.some((p) => pathname.startsWith(p)) && role !== 'SUPERADMIN') {
    return withNoStore(NextResponse.redirect(new URL('/dashboard', request.url)))
  }

  if (DRIVER_PATHS.some((p) => pathname.startsWith(p)) && !['DRIVER', 'SUPERADMIN'].includes(role)) {
    return withNoStore(NextResponse.redirect(new URL('/dashboard', request.url)))
  }

  return withNoStore(NextResponse.next())
}

function withNoStore(response: NextResponse) {
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate')
  response.headers.set('Pragma', 'no-cache')
  response.headers.set('Expires', '0')
  return response
}

export const config = {
  matcher: ['/dashboard', '/dashboard/:path+', '/login', '/register'],
}
