import { describe, expect, it } from 'vitest'
import { loginErrorMessage } from './login-error'

describe('loginErrorMessage', () => {
  it('shows nothing when there is no error', () => {
    expect(loginErrorMessage(null)).toBeNull()
    expect(loginErrorMessage('')).toBeNull()
  })

  it('explains a spent or expired link in plain words', () => {
    expect(loginErrorMessage('Email link is invalid or has expired')).toMatch(/already been used or has expired/)
    expect(loginErrorMessage('invalid-link')).toMatch(/already been used or has expired/)
  })

  it('never echoes a raw provider message', () => {
    expect(loginErrorMessage('<b>something odd</b>')).not.toContain('<b>')
  })
})
