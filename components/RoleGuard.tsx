'use client'
import { useAuth } from '@/contexts/AuthContext'
import type { AuthUser } from '@/contexts/AuthContext'

type Props = {
  roles: NonNullable<AuthUser>['role'][]
  children: React.ReactNode
  fallback?: React.ReactNode
}

/**
 * Renderiza `children` solo si el usuario autenticado tiene uno de los roles indicados.
 * Usa `fallback` como contenido alternativo (por defecto nada).
 *
 * Ejemplo:
 *   <RoleGuard roles={['SUPERADMIN']}>
 *     <button>Crear vehículo</button>
 *   </RoleGuard>
 */
export default function RoleGuard({ roles, children, fallback = null }: Props) {
  const { user } = useAuth()

  if (!user || !roles.includes(user.role)) return <>{fallback}</>

  return <>{children}</>
}
