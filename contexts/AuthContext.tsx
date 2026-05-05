'use client'
import { createContext, useContext } from 'react'

export type AuthUser = {
  id: number
  email: string
  role: 'USER' | 'DRIVER' | 'SUPERADMIN'
} | null

type AuthContextValue = {
  user: AuthUser
  isAuthenticated: boolean
  isSuperAdmin: boolean
  isDriver: boolean
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isAuthenticated: false,
  isSuperAdmin: false,
  isDriver: false,
})

export function AuthProvider({ user, children }: { user: AuthUser; children: React.ReactNode }) {
  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isSuperAdmin: user?.role === 'SUPERADMIN',
        isDriver: user?.role === 'DRIVER' || user?.role === 'SUPERADMIN',
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
