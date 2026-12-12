import NexoStockApp from './NexoStockApp'
import { appAuth } from '@/lib/app-auth'

export default async function HomePage() {
  const user = await appAuth.currentUser()
  const initialUser = user
    ? {
        id: String(user.id),
        name: user.name || 'Comerciante',
        businessName: user.businessName || 'Mi negocio',
        email: user.email || '',
      }
    : null

  return <NexoStockApp key={initialUser?.id ?? 'signed-out'} initialUser={initialUser} />
}
