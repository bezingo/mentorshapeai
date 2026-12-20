'use client'

import { useRouter } from 'next/navigation'
import { RecoverAccessView } from '@/components/auth/RecoverAccessView'

export default function RecoverPage() {
  const router = useRouter()

  return (
    <RecoverAccessView
      onBack={() => router.push('/sign-in')}
      onResendLink={() => router.push('/sign-in')}
      onUseDifferentEmail={() => router.push('/sign-in')}
      onUseEmailCode={() => router.push('/sign-in')}
    />
  )
}
