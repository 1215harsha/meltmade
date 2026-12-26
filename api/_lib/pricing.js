import { adminDb } from './firebaseAdmin.js'

export const STORE = {
  lat: Number(process.env.VITE_STORE_LAT) || 12.9716,
  lng: Number(process.env.VITE_STORE_LNG) || 77.5946,
}
export const MAX_RADIUS_KM = 25
export const FREE_SHIPPING_ABOVE = 1000
export const DELIVERY_FEE = 49
export const WRAP_PRICES = { classic: 0, premium: 99, luxury: 199 }

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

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

export function deliveryInfo(location, hasGift) {
  const lat = Number(location?.lat)
  const lng = Number(location?.lng)
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    throw new HttpError(400, 'Please share your delivery location')
  }
  const distanceKm = haversineKm(STORE, { lat, lng })
  if (distanceKm > MAX_RADIUS_KM) {
    throw new HttpError(400, `Sorry, we deliver only within ${MAX_RADIUS_KM} km`)
  }
  const prep = hasGift ? 24 * 60 : 3 * 60
  const travel = Math.round((distanceKm / 20) * 60) + 15
  const etaMinutes = prep + travel
  return {
    lat,
    lng,
    distanceKm: Math.round(distanceKm * 10) / 10,
    etaMinutes,
    estimatedDeliveryAt: Date.now() + etaMinutes * 60000,
  }
}

const intIn = (v, min, max) => Number.isInteger(v) && v >= min && v <= max

// getAll(refs) -> snapshots; lets us reuse this inside and outside a transaction
export async function priceItems(items, getAll) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
    throw new HttpError(400, 'Your cart is empty')
  }

  const ids = new Set()
  for (const i of items) {
    if (i.type === 'gift') (i.gift?.components || []).forEach((c) => ids.add(String(c.productId)))
    else ids.add(String(i.productId))
  }
  const refs = [...ids].map((id) => adminDb.collection('meltmade-products').doc(id))
  const snaps = await getAll(refs)
  const products = {}
  snaps.forEach((s) => s.exists && (products[s.id] = s.data()))

  const need = {}
  const take = (id, qty) => {
    const p = products[id]
    if (!p) throw new HttpError(400, 'A product in your cart is no longer available')
    need[id] = (need[id] || 0) + qty
    if (need[id] > Number(p.product_quantity)) {
      throw new HttpError(409, `${p.product_name} is out of stock`)
    }
    return p
  }

  const lines = []
  for (const item of items) {
    const qty = Number(item.qty)
    if (!intIn(qty, 1, 20)) throw new HttpError(400, 'Invalid quantity')

    if (item.type === 'gift') {
      const g = item.gift || {}
      const comps = g.components
      if (!Array.isArray(comps) || comps.length === 0 || comps.length > 15) {
        throw new HttpError(400, 'Gift box is empty')
      }
      const wrapPrice = WRAP_PRICES[g.wrap]
      if (wrapPrice === undefined) throw new HttpError(400, 'Invalid wrapping option')

      let sum = 0
      const compLines = []
      for (const c of comps) {
        const cq = Number(c.qty)
        if (!intIn(cq, 1, 20)) throw new HttpError(400, 'Invalid quantity')
        const p = take(String(c.productId), cq * qty)
        sum += Number(p.product_price) * cq
        compLines.push({ productId: String(c.productId), name: p.product_name, qty: cq })
      }
      const unitPrice = sum + wrapPrice
      lines.push({
        type: 'gift',
        name: 'Custom Gift Box',
        components: compLines,
        wrap: g.wrap,
        wrapPrice,
        occasion: String(g.occasion || '').slice(0, 50),
        description: String(g.description || '').slice(0, 500),
        cardMessage: String(g.cardMessage || '').slice(0, 200),
        unitPrice,
        qty,
        lineTotal: unitPrice * qty,
      })
    } else {
      const p = take(String(item.productId), qty)
      const unitPrice = Number(p.product_price)
      lines.push({
        type: 'product',
        productId: String(item.productId),
        name: p.product_name,
        img: p.product_img,
        unitPrice,
        qty,
        lineTotal: unitPrice * qty,
      })
    }
  }

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0)
  return { lines, subtotal, need }
}