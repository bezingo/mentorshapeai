'use client'

import { useState, useCallback, useEffect } from 'react'
import { RiAddLine, RiInformationLine, RiPriceTag3Line, RiRefreshLine } from '@remixicon/react'
import { buttonClass } from '@/components/dashboard/ui'
import {
  EmptyPanel,
  LoadErrorPanel,
  PageHeader,
  PageShell,
  SkeletonPanels,
} from '@/components/dashboard/page-kit'
import { getPagesCopy } from '@/components/dashboard/pages-copy'
import { useI18n } from '@/lib/i18n'
import { OfferCard, type MentorOffer } from './OfferCard'
import { OfferModal } from './OfferModal'
import { PaymentRequiredBanner } from './PaymentRequiredBanner'

interface OffersListProps {
  /** Initial offers to display (can be loaded externally) */
  initialOffers?: MentorOffer[]
  /** Whether to fetch offers on mount */
  fetchOnMount?: boolean
  /** Callback when offers change (for parent sync) */
  onOffersChange?: (offers: MentorOffer[]) => void
  /** Callback for payment setup CTA */
  onSetupPayments?: () => void
  /** Custom class names */
  className?: string
}

/**
 * The Offers page: title, the "Add offer" action, and the mentor's offers with
 * reordering. A list that could not be loaded says so and offers a retry; it
 * never shows "no offers yet" for an account whose offers simply failed to load.
 */
export function OffersList({
  initialOffers = [],
  fetchOnMount = true,
  onOffersChange,
  onSetupPayments,
  className,
}: OffersListProps) {
  // State
  const [offers, setOffers] = useState<MentorOffer[]>(initialOffers)
  const [isLoading, setIsLoading] = useState(fetchOnMount && initialOffers.length === 0)
  const [isSaving, setIsSaving] = useState(false)
  /** A change (save, delete, reorder) that did not go through. */
  const [error, setError] = useState<string | null>(null)
  /** The list itself could not be loaded. */
  const [loadFailed, setLoadFailed] = useState(false)
  const { locale } = useI18n()
  const copy = getPagesCopy(locale)
  const c = copy.offers

  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [editingOffer, setEditingOffer] = useState<MentorOffer | null>(null)

  // M0 school-pilot: Payment setup is disabled. No paid consults.
  // This flag is kept for backward compatibility but should always be false.
  const hasPaymentRequiredOffers = false

  // Fetch offers from API
  const fetchOffers = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    setLoadFailed(false)

    try {
      const response = await fetch('/api/mentor/offers')
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to fetch offers')
      }

      setOffers(result.data || [])
    } catch (err) {
      console.error('Offers: could not load the list:', err)
      setLoadFailed(true)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Fetch offers on mount
  useEffect(() => {
    if (fetchOnMount && initialOffers.length === 0) {
      void fetchOffers()
    }
    // Runs once: the list is loaded when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Sync with parent when offers change
  useEffect(() => {
    onOffersChange?.(offers)
  }, [offers, onOffersChange])

  // Create a new offer
  const handleCreate = useCallback(
    async (data: Omit<MentorOffer, 'id' | 'mentor_profile_id' | 'payment_required' | 'sort_order'>) => {
      setError(null)

      try {
        const response = await fetch('/api/mentor/offers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error?.message || 'Failed to create offer')
        }

        setOffers((prev) => [...prev, result.data])
        setModalOpen(false)
        setEditingOffer(null)
      } catch (err) {
        throw err // Re-throw to let modal handle error state
      }
    },
    []
  )

  // Update an existing offer
  const handleUpdate = useCallback(
    async (data: Omit<MentorOffer, 'id' | 'mentor_profile_id' | 'payment_required' | 'sort_order'>) => {
      if (!editingOffer) return
      setError(null)

      try {
        const response = await fetch(`/api/mentor/offers/${editingOffer.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error?.message || 'Failed to update offer')
        }

        setOffers((prev) =>
          prev.map((offer) => (offer.id === editingOffer.id ? result.data : offer))
        )
        setModalOpen(false)
        setEditingOffer(null)
      } catch (err) {
        throw err // Re-throw to let modal handle error state
      }
    },
    [editingOffer]
  )

  // Save handler for modal (create or update)
  const handleSave = useCallback(
    async (data: Omit<MentorOffer, 'id' | 'mentor_profile_id' | 'payment_required' | 'sort_order'>) => {
      setIsSaving(true)
      try {
        if (editingOffer) {
          await handleUpdate(data)
        } else {
          await handleCreate(data)
        }
      } finally {
        setIsSaving(false)
      }
    },
    [editingOffer, handleCreate, handleUpdate]
  )

  // Delete an offer
  const handleDelete = useCallback(async (offerId: string) => {
    setError(null)

    try {
      const response = await fetch(`/api/mentor/offers/${offerId}`, {
        method: 'DELETE',
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to delete offer')
      }

      setOffers((prev) => prev.filter((offer) => offer.id !== offerId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete offer')
      throw err
    }
  }, [])

  // Toggle offer active status
  const handleToggle = useCallback(async (offerId: string) => {
    setError(null)

    try {
      const response = await fetch(`/api/mentor/offers/${offerId}/toggle`, {
        method: 'PATCH',
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to toggle offer')
      }

      setOffers((prev) =>
        prev.map((offer) => (offer.id === offerId ? result.data : offer))
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle offer')
      throw err
    }
  }, [])

  // Move offer up in sort order
  const handleMoveUp = useCallback(async (offerId: string) => {
    const index = offers.findIndex((o) => o.id === offerId)
    if (index <= 0) return

    const newOffers = [...offers]
    const temp = newOffers[index]
    newOffers[index] = newOffers[index - 1]
    newOffers[index - 1] = temp

    // Update sort orders
    const updatedOffers = newOffers.map((offer, idx) => ({
      ...offer,
      sort_order: idx,
    }))

    setOffers(updatedOffers)

    // Persist to server
    try {
      await fetch(`/api/mentor/offers/${offerId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sort_order: index - 1 }),
      })
      await fetch(`/api/mentor/offers/${offers[index - 1].id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sort_order: index }),
      })
    } catch (err) {
      // Revert on error
      setOffers(offers)
      setError(c.actionFailed)
    }
  }, [offers, c.actionFailed])

  // Move offer down in sort order
  const handleMoveDown = useCallback(async (offerId: string) => {
    const index = offers.findIndex((o) => o.id === offerId)
    if (index < 0 || index >= offers.length - 1) return

    const newOffers = [...offers]
    const temp = newOffers[index]
    newOffers[index] = newOffers[index + 1]
    newOffers[index + 1] = temp

    // Update sort orders
    const updatedOffers = newOffers.map((offer, idx) => ({
      ...offer,
      sort_order: idx,
    }))

    setOffers(updatedOffers)

    // Persist to server
    try {
      await fetch(`/api/mentor/offers/${offerId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sort_order: index + 1 }),
      })
      await fetch(`/api/mentor/offers/${offers[index + 1].id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sort_order: index }),
      })
    } catch (err) {
      // Revert on error
      setOffers(offers)
      setError(c.actionFailed)
    }
  }, [offers, c.actionFailed])

  // Open modal for editing
  const handleEdit = useCallback((offer: MentorOffer) => {
    setEditingOffer(offer)
    setModalOpen(true)
  }, [])

  // Open modal for creating
  const handleAddNew = useCallback(() => {
    setEditingOffer(null)
    setModalOpen(true)
  }, [])

  // Close modal
  const handleCloseModal = useCallback(() => {
    if (!isSaving) {
      setModalOpen(false)
      setEditingOffer(null)
    }
  }, [isSaving])

  const showList = !isLoading && !loadFailed && offers.length > 0
  const showEmpty = !isLoading && !loadFailed && offers.length === 0

  return (
    <PageShell className={className}>
      <PageHeader
        title={c.title}
        description={c.description}
        actions={
          showList ? (
            <button type="button" onClick={handleAddNew} className={buttonClass('accent', 'md')}>
              <RiAddLine className="size-4" aria-hidden />
              {c.add}
            </button>
          ) : null
        }
      />

      {hasPaymentRequiredOffers && <PaymentRequiredBanner onSetupPayments={onSetupPayments} />}

      {error ? (
        <p role="alert" className="rounded-ms-md bg-ms-surface-200 px-4 py-3 text-ms-body-s text-ms-danger">
          {error}
        </p>
      ) : null}

      {isLoading ? <SkeletonPanels count={2} label={c.loading} /> : null}

      {!isLoading && loadFailed ? (
        <LoadErrorPanel
          title={c.errorTitle}
          body={c.errorBody}
          actions={
            <button type="button" onClick={() => void fetchOffers()} className={buttonClass('primary', 'md')}>
              <RiRefreshLine className="size-4" aria-hidden />
              {copy.common.tryAgain}
            </button>
          }
        />
      ) : null}

      {showEmpty ? (
        <EmptyPanel
          icon={RiPriceTag3Line}
          tint="sky"
          title={c.emptyTitle}
          body={c.emptyBody}
          actions={
            <button type="button" onClick={handleAddNew} className={buttonClass('accent', 'md')}>
              <RiAddLine className="size-4" aria-hidden />
              {c.emptyCta}
            </button>
          }
        />
      ) : null}

      {showList ? (
        <div className="flex flex-col gap-3">
          {offers.length > 1 ? (
            <p className="flex items-start gap-2 text-ms-body-s text-ms-ink-muted">
              <RiInformationLine className="mt-0.5 size-4 shrink-0" aria-hidden />
              {c.reorderNote}
            </p>
          ) : null}

          {offers.map((offer, index) => (
            <OfferCard
              key={offer.id}
              offer={offer}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggle={handleToggle}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
              isFirst={index === 0}
              isLast={index === offers.length - 1}
            />
          ))}
        </div>
      ) : null}

      <OfferModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        onSave={handleSave}
        offer={editingOffer}
        isSaving={isSaving}
      />
    </PageShell>
  )
}
