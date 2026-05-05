import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyAccessToken } from '@/lib/auth'
import type { JWTPayload } from '@/lib/auth'

/**
 * Obtiene el usuario autenticado desde la cookie en un Server Component.
 * Redirige a /login si no hay token válido.
 * Redirige a /dashboard si el rol no está en los roles permitidos.
 */
export async function getUser(allowedRoles?: JWTPayload['role'][]): Promise<JWTPayload> {
  const cookieStore = await cookies()
  const token = cookieStore.get('access_token')?.value

  if (!token) redirect('/login')

  let user: JWTPayload
  try {
    user = await verifyAccessToken(token)
  } catch {
    redirect('/login')
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    redirect('/dashboard')
  }

  return user
}
