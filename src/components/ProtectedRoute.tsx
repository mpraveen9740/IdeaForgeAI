import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

type RouteGuardProps = {
  children: ReactNode
}

export function ProtectedRoute({ children }: RouteGuardProps) {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <p className="route-loading" role="status">Restoring your session…</p>
  }

  if (!user) {
    return <Navigate replace state={{ from: location }} to="/login" />
  }

  return children
}

export function GuestRoute({ children }: RouteGuardProps) {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <p className="route-loading" role="status">Restoring your session…</p>
  }

  if (user) return <Navigate replace to="/dashboard" />
  return children
}
