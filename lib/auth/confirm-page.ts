import type { EmailOtpType } from '@supabase/supabase-js'

/**
 * The one-click page an emailed sign-in link opens.
 *
 * Why this page exists: the token in a magic link works ONCE. Corporate
 * mail filters (Microsoft Defender Safe Links, Mimecast, Proofpoint,
 * Barracuda…) open every link in an email to scan it before the person
 * ever sees it. When /auth/confirm verified the token on GET, that scan
 * spent the token, so the person's own click failed with "Email link is
 * invalid or has expired" and landed on /login. The funnel only accepts
 * work emails, so almost every Agency AI signup sits behind such a filter.
 *
 * Scanners follow links; they do not press buttons. So the GET only shows
 * this page, and the token is spent by the POST its button sends. No
 * auto-submit script: some scanners run JavaScript.
 */

const INK = '#25313d'
const HEADING = '#34475b'
const ACCENT = '#f03e6a'
const PAPER = '#fbfaf8'
const RULE = '#e4e2dc'

const EMAIL_OTP_TYPES: readonly EmailOtpType[] = [
  'magiclink',
  'signup',
  'invite',
  'recovery',
  'email',
  'email_change',
]

export function isEmailOtpType(value: string | null | undefined): value is EmailOtpType {
  return !!value && (EMAIL_OTP_TYPES as readonly string[]).includes(value)
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export type ConfirmPageInput = {
  tokenHash: string
  type: EmailOtpType
  next: string
}

export function confirmPageHtml(input: ConfirmPageInput): string {
  const sans = "'Poppins', -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title>Continue to your help centre — Growthable</title>
</head>
<body style="margin:0;padding:0;background:${PAPER};font-family:${sans};color:${INK};">
<main style="max-width:420px;margin:0 auto;padding:96px 24px;">
<div style="background:#ffffff;border:1px solid ${RULE};border-radius:12px;padding:32px;">
<p style="margin:0;font-size:19px;font-weight:800;letter-spacing:-0.02em;color:${HEADING};">Growthable</p>
<h1 style="margin:20px 0 0 0;font-size:24px;line-height:1.2;font-weight:800;color:${HEADING};">One click and you're in.</h1>
<p style="margin:12px 0 0 0;font-size:15px;line-height:1.6;">Press the button to confirm your email and open your help centre.</p>
<form method="post" action="/auth/confirm" style="margin:24px 0 0 0;">
<input type="hidden" name="token_hash" value="${escapeHtml(input.tokenHash)}">
<input type="hidden" name="type" value="${escapeHtml(input.type)}">
<input type="hidden" name="next" value="${escapeHtml(input.next)}">
<button type="submit" style="background:${ACCENT};color:#ffffff;border:0;border-radius:8px;padding:13px 26px;font-family:${sans};font-size:15px;font-weight:600;cursor:pointer;">Continue</button>
</form>
</div>
</main>
</body>
</html>`
}
