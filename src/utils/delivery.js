export const STORE = {
  lat: Number(import.meta.env.VITE_STORE_LAT) || 12.9716,
  lng: Number(import.meta.env.VITE_STORE_LNG) || 77.5946,
}
export const MAX_RADIUS_KM = 25
export const FREE_SHIPPING_ABOVE = 1000
export const DELIVERY_FEE = 49

export const shippingFee = (subtotal) => (subtotal >= FREE_SHIPPING_ABOVE ? 0 : DELIVERY_FEE)

export const WRAP_OPTIONS = [
  { id: 'classic', label: 'Classic wrap', price: 0 },
  { id: 'premium', label: 'Premium box', price: 99 },
  { id: 'luxury', label: 'Luxury gift box', price: 199 },
]

export function haversineKm(a, b) {
  const R = 6371
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(x))
}

export function estimateMinutes(distanceKm, hasGift) {
  const prep = hasGift ? 24 * 60 : 3 * 60
  return prep + Math.round((distanceKm / 20) * 60) + 15
}

const fmt = (d) =>
  d.toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export function formatEtaWindow(fromMs) {
  return `${fmt(new Date(fromMs))} – ${fmt(new Date(fromMs + 60 * 60000))}`
}