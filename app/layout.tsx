import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { cookies } from 'next/headers'
import { verifyAccessToken } from '@/lib/auth'
import { AuthProvider } from '@/contexts/AuthContext'
import type { AuthUser } from '@/contexts/AuthContext'
import SessionGuard from '@/components/SessionGuard'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Mi App',
  description: 'Plataforma de gestión de transporte',
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let user: AuthUser = null

  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('access_token')?.value
    if (token) {
      user = await verifyAccessToken(token) as AuthUser
    }
  } catch {
    // token inválido o expirado — user queda null
  }

  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <AuthProvider user={user}>
          <SessionGuard />
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
