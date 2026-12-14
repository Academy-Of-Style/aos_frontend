import { SignInGate } from '@/components/auth/sign-in-gate'
import ClientDetailPage from './client-detail'

export default async function Page({ params, searchParams }: { params: Promise<{ clientId: string }>; searchParams: Promise<{ as?: string; all?: string; prepareRecap?: string }> }) {
  const [{ clientId }, query] = await Promise.all([params, searchParams])
  return <SignInGate><ClientDetailPage clientId={clientId} roleCode={query.as ?? 'founder_admin'} showAll={query.all === '1'} prepareRecap={query.prepareRecap === '1'} /></SignInGate>
}
