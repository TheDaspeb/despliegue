import { NextRequest, NextResponse } from 'next/server'
import { verifyAccessToken } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const token = request.cookies.get('access_token')?.value

  if (!token) {
    return noStore(NextResponse.json({ error: 'No autenticado' }, { status: 401 }))
  }

  try {
    const payload = await verifyAccessToken(token)
    return noStore(NextResponse.json({ user: payload }))
  } catch {
    return noStore(NextResponse.json({ error: 'Token invalido o expirado' }, { status: 401 }))
  }
}

function noStore(response: NextResponse) {
  response.headers.set('Cache-Control', 'no-store')
  return response
}
