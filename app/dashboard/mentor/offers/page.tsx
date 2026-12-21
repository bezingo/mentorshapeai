'use client'

import { OffersList } from '@/components/mentor/offers/OffersList'

export default function MentorOffersPage() {
  return (
    <OffersList
      fetchOnMount
      onSetupPayments={() => {
        // School-pilot mode: payments are off, so this is never triggered.
      }}
    />
  )
}
