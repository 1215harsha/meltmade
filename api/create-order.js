import { FieldValue } from 'firebase-admin/firestore'
import { adminAuth, adminDb } from './_lib/firebaseAdmin.js'
import {
  HttpError, priceItems, deliveryInfo, FREE_SHIPPING_ABOVE, DELIVERY_FEE,
} from './_lib/pricing.js'
import { expireStaleOrders } from './_lib/orders.js'

async function createRazorpayOrder(total, receipt) {
  const auth = Buffer.from(
    `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
  ).toString('base64')
  const r = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
    body: JSON.stringify({ amount: Math.round(total * 100), currency: 'INR', receipt }),
  })
  if (!r.ok) {
    console.error('Razorpay error', await r.text())
    throw new HttpError(502, 'Payment gateway error, please try again')
  }
  return r.json()
}

function cleanAddress(a = {}) {
  const out = {
    name: String(a.name || '').trim().slice(0, 80),
    phone: String(a.phone || '').trim(),
    line1: String(a.line1 || '').trim().slice(0, 200),
    landmark: String(a.landmark || '').trim().slice(0, 100),
    city: String(a.city || '').trim().slice(0, 60),
    pincode: String(a.pincode || '').trim(),
  }
  if (!out.name || !out.line1 || !out.city) throw new HttpError(400, 'Please fill the address')
  if (!/^\d{10}$/.test(out.phone)) throw new HttpError(400, 'Enter a valid 10-digit phone number')
  if (!/^\d{6}$/.test(out.pincode)) throw new HttpError(400, 'Enter a valid 6-digit pincode')
  return out
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  try {
    let decoded
    try {
      const token = (req.headers.authorization || '').replace('Bearer ', '')
      decoded = await adminAuth.verifyIdToken(token)
    } catch {
      throw new HttpError(401, 'Please log in again')
    }
    if (!decoded.email_verified) throw new HttpError(403, 'Please verify your email first')
      await expireStaleOrders().catch(console.error)

    const { items, address, location, paymentMethod } = req.body || {}
    if (!['online', 'cod'].includes(paymentMethod)) throw new HttpError(400, 'Invalid payment method')

    const cleanedAddress = cleanAddress(address)
    const hasGift = Array.isArray(items) && items.some((i) => i.type === 'gift')
    const delivery = deliveryInfo(location, hasGift)

    const orderRef = adminDb.collection('orders').doc()

    // 1) price the cart (outside the transaction, needed for the Razorpay amount)
    const first = await priceItems(items, (refs) => adminDb.getAll(...refs))
    const deliveryFee = first.subtotal >= FREE_SHIPPING_ABOVE ? 0 : DELIVERY_FEE
    const total = first.subtotal + deliveryFee

    // 2) create the Razorpay order
    const rzp = paymentMethod === 'online' ? await createRazorpayOrder(total, orderRef.id) : null

    // 3) re-check stock + save order + reduce stock atomically
    await adminDb.runTransaction(async (tx) => {
      const priced = await priceItems(items, (refs) => tx.getAll(...refs))
      if (priced.subtotal !== first.subtotal) {
        throw new HttpError(409, 'Prices changed, please review your cart')
      }
      for (const [id, qty] of Object.entries(priced.need)) {
        tx.update(adminDb.collection('meltmade-products').doc(id), {
          product_quantity: FieldValue.increment(-qty),
        })
      }
      tx.set(orderRef, {
        userId: decoded.uid,
        userEmail: decoded.email,
        items: priced.lines,
        subtotal: priced.subtotal,
        deliveryFee,
        total,
        paymentMethod,
        paymentStatus: paymentMethod === 'cod' ? 'cod_pending' : 'pending',
        status: paymentMethod === 'cod' ? 'placed' : 'awaiting_payment',
        razorpayOrderId: rzp?.id || null,
        address: cleanedAddress,
        location: { lat: delivery.lat, lng: delivery.lng },
        distanceKm: delivery.distanceKm,
        etaMinutes: delivery.etaMinutes,
        estimatedDeliveryAt: delivery.estimatedDeliveryAt,
        createdAt: Date.now(),
      })
    })

    res.status(200).json({
      orderId: orderRef.id,
      total,
      amount: Math.round(total * 100),
      razorpayOrderId: rzp?.id || null,
      estimatedDeliveryAt: delivery.estimatedDeliveryAt,
    })
  } catch (e) {
    if (!e.status) console.error(e)
    res.status(e.status || 500).json({ error: e.status ? e.message : 'Something went wrong' })
  }
}