import { loginErrorMessage } from '@/lib/auth/login-error'
import { LoginForm } from './login-form'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams
  return <LoginForm linkError={loginErrorMessage(error)} />
}
