import { adminAuth, adminDb } from './_lib/firebaseAdmin.js'
import { cancelUnpaidOrder } from './_lib/orders.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  try {
    const token = (req.headers.authorization || '').replace('Bearer ', '')
    const decoded = await adminAuth.verifyIdToken(token).catch(() => null)
    if (!decoded) return res.status(401).json({ error: 'Please log in again' })

    const { orderId } = req.body || {}
    if (!orderId) return res.status(400).json({ error: 'Missing order id' })

    const ref = adminDb.collection('orders').doc(String(orderId))
    const snap = await ref.get()
    if (!snap.exists || snap.data().userId !== decoded.uid) {
      return res.status(404).json({ error: 'Order not found' })
    }

    const result = await cancelUnpaidOrder(ref, 'cancelled by customer')
    if (result === 'not_pending') {
      return res.status(409).json({ error: 'This order can no longer be cancelled' })
    }
    res.status(200).json({ ok: true, result })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Something went wrong' })
  }
}