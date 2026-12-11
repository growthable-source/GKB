'use client'

import { useActionState } from 'react'
import type { ResendState } from '@/app/(marketing)/get/actions'

export function ResendForm({
  action,
}: {
  action: (prev: ResendState | null, formData: FormData) => Promise<ResendState>
}) {
  const [state, formAction, pending] = useActionState(action, null)

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <button
        type="submit"
        disabled={pending}
        className="w-fit cursor-pointer rounded-lg border border-[color:var(--mk-rule-strong)] px-4 py-2.5 text-sm font-medium text-[color:var(--mk-ink)] transition-colors hover:border-[color:var(--mk-accent)] disabled:opacity-50"
      >
        {pending ? 'Sending…' : 'Send the email again'}
      </button>
      {state?.sent && (
        <p className="text-sm text-[color:var(--mk-ink-soft)]">
          Sent. Use the newest email: it replaces the link in any earlier one.
        </p>
      )}
      {state?.error && <p className="text-sm text-[color:var(--mk-accent)]">{state.error}</p>}
    </form>
  )
}
