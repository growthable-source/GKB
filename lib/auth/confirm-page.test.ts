import { describe, expect, it } from 'vitest'
import { confirmPageHtml, isEmailOtpType } from './confirm-page'

describe('confirmPageHtml', () => {
  it('posts the token back to /auth/confirm instead of spending it on load', () => {
    const html = confirmPageHtml({ tokenHash: 'abc123', type: 'magiclink', next: '/admin/articles' })
    expect(html).toContain('method="post" action="/auth/confirm"')
    expect(html).toContain('name="token_hash" value="abc123"')
    expect(html).toContain('name="type" value="magiclink"')
    expect(html).toContain('name="next" value="/admin/articles"')
  })

  it('never auto-submits, because some mail scanners run scripts', () => {
    const html = confirmPageHtml({ tokenHash: 'abc', type: 'magiclink', next: '/dashboard' })
    expect(html).not.toMatch(/<script/i)
    expect(html).not.toMatch(/http-equiv="refresh"/i)
  })

  it('escapes values so a crafted link cannot inject markup', () => {
    const html = confirmPageHtml({ tokenHash: '"><script>x</script>', type: 'magiclink', next: '/a"b' })
    expect(html).not.toContain('<script>x</script>')
    expect(html).toContain('&quot;&gt;&lt;script&gt;')
    expect(html).toContain('value="/a&quot;b"')
  })
})

describe('isEmailOtpType', () => {
  it('accepts the email OTP types Supabase verifies', () => {
    expect(isEmailOtpType('magiclink')).toBe(true)
    expect(isEmailOtpType('signup')).toBe(true)
  })

  it('rejects anything else', () => {
    expect(isEmailOtpType(null)).toBe(false)
    expect(isEmailOtpType('sms')).toBe(false)
    expect(isEmailOtpType('')).toBe(false)
  })
})
