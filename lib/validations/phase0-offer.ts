export function offerAvailable(type: string, price: number | null | undefined) {
  return process.env.PAID_OFFERS_ENABLED === 'true' || (type !== 'paid_consult' && (price ?? 0) === 0)
}
