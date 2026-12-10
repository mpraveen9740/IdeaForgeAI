import { getSupabaseClient } from '../lib/supabase'

export type SignUpResult = {
  needsEmailConfirmation: boolean
}

export const authService = {
  async signUp(name: string, email: string, password: string): Promise<SignUpResult> {
    if (!name.trim()) throw new Error('Enter your name to create an account.')
    if (name.trim().length > 120) throw new Error('Your name must be 120 characters or fewer.')
    if (!email.trim()) throw new Error('Enter your email address.')
    if (password.length < 8) throw new Error('Your password must be at least 8 characters.')

    const { data, error } = await getSupabaseClient().auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name.trim() },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    })

    if (error) throw error

    return { needsEmailConfirmation: !data.session }
  },

  async verifyEmailOtp(email: string, token: string): Promise<void> {
    if (!email.trim()) throw new Error('Enter your email address.')
    if (!/^\d{6}$/.test(token.trim())) {
      throw new Error('Enter the 6-digit code from your email.')
    }

    const { error } = await getSupabaseClient().auth.verifyOtp({
      email: email.trim(),
      token: token.trim(),
      type: 'email',
    })

    if (error) throw error
  },

  async resendEmailOtp(email: string): Promise<void> {
    if (!email.trim()) throw new Error('Enter your email address.')

    const { error } = await getSupabaseClient().auth.resend({
      email: email.trim(),
      type: 'signup',
    })

    if (error) throw error
  },

  async signIn(email: string, password: string) {
    const { data, error } = await getSupabaseClient().auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error
    return data
  },

  async signOut(): Promise<void> {
    const { error } = await getSupabaseClient().auth.signOut()
    if (error) throw error
  },
}
