import { type User } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { NextResponse } from 'next/server'
import { userClient } from '@/lib/db/client'
import { safeNext, DEFAULT_NEXT } from '@/lib/auth/safe-next'
import { confirmPageHtml, isEmailOtpType } from '@/lib/auth/confirm-page'
import { findPendingSignupByEmail } from '@/lib/signup/repository'

export const dynamic = 'force-dynamic'

/**
 * Exchanges a sign-in link for a session.
 *
 * Two link shapes have to work, because which one arrives depends on the email
 * template configured for the project rather than on anything in this codebase:
 *
 *   - `token_hash` + `type`, from our own emails (lib/signup/send-link.ts,
 *     app/login/actions.ts) and the custom template in supabase/templates.
 *   - `code`, from Supabase's stock template, which routes through its own
 *     verify endpoint and hands back a PKCE code.
 *
 * A `token_hash` link is spent in TWO steps: GET shows a one-button page
 * (lib/auth/confirm-page.ts) and POST verifies. Verifying on GET let mail
 * scanners spend the single-use token before the person clicked, which sent
 * them back to /login. A `code` is useless without the PKCE verifier cookie
 * in the person's own browser, so a scanner cannot spend it; it stays on GET.
 */
export async function GET(request: Request) {
  const url = new URL(request.url)
  const tokenHash = url.searchParams.get('token_hash')
  const type = url.searchParams.get('type')
  const code = url.searchParams.get('code')
  const next = safeNext(url.searchParams.get('next'))

  if (tokenHash && isEmailOtpType(type)) {
    return new Response(confirmPageHtml({ tokenHash, type, next }), {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-store',
        'referrer-policy': 'no-referrer',
        'x-robots-tag': 'noindex, nofollow',
      },
    })
  }

  if (code) {
    const { data, error } = await (await userClient()).auth.exchangeCodeForSession(code)
    if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`)
    redirect(await destination(data.user, next))
  }

  redirect('/login?error=invalid-link')
}

/** The button on the GET page. Spends the token and signs the browser in. */
export async function POST(request: Request) {
  const url = new URL(request.url)

  // Login-CSRF guard: only our own page may post a token here.
  const origin = request.headers.get('origin')
  if (origin && origin !== 'null' && origin !== url.origin) {
    return new Response('Cross-site request refused', { status: 403 })
  }

  const form = await request.formData().catch(() => null)
  const tokenHash = String(form?.get('token_hash') ?? '')
  const type = String(form?.get('type') ?? '')
  const next = safeNext(String(form?.get('next') ?? ''))

  // 303 so the browser follows with GET: /get/claim and /dashboard are GET-only.
  const go = (path: string) => NextResponse.redirect(new URL(path, url.origin), 303)

  if (!tokenHash || !isEmailOtpType(type)) return go('/login?error=invalid-link')

  const { data, error } = await (await userClient()).auth.verifyOtp({ type, token_hash: tokenHash })
  if (error) return go(`/login?error=${encodeURIComponent(error.message)}`)

  return go(await destination(data.user, next))
}

/**
 * Neither template can carry a destination: the custom one hardcodes its URL,
 * and the stock one round-trips through Supabase. The pending signup row says
 * where to land instead — and only when the caller asked for nothing in
 * particular, so an explicit `next` always wins.
 */
async function destination(user: User | null, next: string): Promise<string> {
  const email = user?.email
  if (next === DEFAULT_NEXT && email && (await findPendingSignupByEmail(email))) {
    return '/get/claim'
  }
  return next
}
