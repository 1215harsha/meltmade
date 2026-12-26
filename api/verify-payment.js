import crypto from 'node:crypto'
import { adminAuth, adminDb } from './_lib/firebaseAdmin.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '')
    const decoded = await adminAuth.verifyIdToken(token).catch(() => null)
    if (!decoded) return res.status(401).json({ error: 'Please log in again' })

    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {}
    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: 'Missing payment details' })
    }

    const ref = adminDb.collection('orders').doc(String(orderId))
    const snap = await ref.get()
    const order = snap.data()
    if (!snap.exists || order.userId !== decoded.uid || order.razorpayOrderId !== razorpay_order_id) {
      return res.status(404).json({ error: 'Order not found' })
    }

    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex')

    const a = Buffer.from(expected)
    const b = Buffer.from(String(razorpay_signature))
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(400).json({ error: 'Payment verification failed' })
    }

    // NEW: payment arrived for an order that was already cancelled
    if (order.status === 'cancelled') {
      await ref.update({ paymentStatus: 'paid_after_cancel', razorpayPaymentId: razorpay_payment_id })
      return res.status(409).json({
        error: 'This order was cancelled before the payment finished. Please contact us for a refund.',
      })
    }

    await ref.update({
      paymentStatus: 'paid',
      status: 'confirmed',
      razorpayPaymentId: razorpay_payment_id,
      paidAt: Date.now(),
    })
    res.status(200).json({ ok: true })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Something went wrong' })
  }
}