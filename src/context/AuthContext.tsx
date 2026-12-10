import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { authService, type SignUpResult } from '../services/authService'
import { getSupabaseClient } from '../lib/supabase'

type AuthContextValue = {
  user: User | null
  session: Session | null
  isLoading: boolean
  configurationError: string | null
  signUp: (name: string, email: string, password: string) => Promise<SignUpResult>
  verifyEmailOtp: (email: string, token: string) => Promise<void>
  resendEmailOtp: (email: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [configurationError, setConfigurationError] = useState<string | null>(null)

  useEffect(() => {
    let receivedAuthEvent = false
    let active = true
    let unsubscribe = () => {}

    try {
      const supabase = getSupabaseClient()
      const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
        receivedAuthEvent = true
        if (!active) return
        setSession(nextSession)
        setConfigurationError(null)
        setIsLoading(false)
      })
      unsubscribe = () => data.subscription.unsubscribe()

      void supabase.auth.getSession().then(({ data: sessionData, error }) => {
        if (!active) return
        if (error) {
          setConfigurationError(error.message)
        } else if (!receivedAuthEvent) {
          setSession(sessionData.session)
        }
        setIsLoading(false)
      }).catch((error: unknown) => {
        if (!active) return
        setConfigurationError(
          error instanceof Error ? error.message : 'Unable to restore your session.',
        )
        setIsLoading(false)
      })
    } catch (error) {
      setConfigurationError(
        error instanceof Error ? error.message : 'Supabase is not configured.',
      )
      setIsLoading(false)
    }

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const signUp = useCallback(
    (name: string, email: string, password: string) =>
      authService.signUp(name, email, password),
    [],
  )

  const verifyEmailOtp = useCallback(
    (email: string, token: string) =>
      authService.verifyEmailOtp(email, token),
    [],
  )

  const resendEmailOtp = useCallback(
    (email: string) => authService.resendEmailOtp(email),
    [],
  )

  const signIn = useCallback(async (email: string, password: string) => {
    await authService.signIn(email, password)
  }, [])

  const signOut = useCallback(async () => {
    await authService.signOut()
    setSession(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      session,
      isLoading,
      configurationError,
      signUp,
      verifyEmailOtp,
      resendEmailOtp,
      signIn,
      signOut,
    }),
    [session, isLoading, configurationError, signUp, verifyEmailOtp, resendEmailOtp, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider.')
  return context
}
