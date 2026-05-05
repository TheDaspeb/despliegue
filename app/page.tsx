import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyAccessToken } from '@/lib/auth'

export default async function RootPage() {
  const cookieStore = await cookies()
  const token = cookieStore.get('access_token')?.value

  if (token) {
    try {
      await verifyAccessToken(token)
      redirect('/dashboard')
    } catch {
      // token inválido o expirado — ir a login
    }
  }

  redirect('/login')
}
