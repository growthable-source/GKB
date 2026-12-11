/**
 * Turns the `?error=` that /auth/confirm puts on /login into words a
 * person can act on.
 *
 * /login used to ignore the parameter, so a failed link looked exactly
 * like being sent back to the sign-in form for no reason. Supabase's own
 * messages are not shown raw: they are written for developers.
 */
export function loginErrorMessage(raw: string | null | undefined): string | null {
  if (!raw) return null
  const text = raw.toLowerCase()

  if (text.includes('expired') || text.includes('invalid') || text === 'invalid-link') {
    return 'That link has already been used or has expired. Enter your email and we will send you a fresh one.'
  }
  return 'We could not sign you in with that link. Enter your email and we will send you a fresh one.'
}
