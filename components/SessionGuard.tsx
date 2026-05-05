'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect } from 'react'

const PROTECTED_PATHS = ['/dashboard']

export default function SessionGuard() {
  const pathname = usePathname()
  const router = useRouter()
  const isProtectedPath = PROTECTED_PATHS.some((path) => pathname.startsWith(path))

  const verifySession = useCallback(async () => {
    if (!isProtectedPath) return

    try {
      const response = await fetch('/api/auth/me', {
        cache: 'no-store',
        credentials: 'include',
        headers: { 'Cache-Control': 'no-cache' },
      })

      if (response.status === 401) {
        router.replace('/login')
        router.refresh()
      }
    } catch {
      router.replace('/login')
      router.refresh()
    }
  }, [isProtectedPath, router])

  useEffect(() => {
    void verifySession()

    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) void verifySession()
    }

    function handleFocus() {
      void verifySession()
    }

    document.addEventListener('visibilitychange', handleFocus)
    window.addEventListener('focus', handleFocus)
    window.addEventListener('pageshow', handlePageShow)

    return () => {
      document.removeEventListener('visibilitychange', handleFocus)
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('pageshow', handlePageShow)
    }
  }, [verifySession])

  return null
}
