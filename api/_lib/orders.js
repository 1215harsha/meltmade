import { FieldValue } from 'firebase-admin/firestore'
import { adminDb } from './firebaseAdmin.js'

const PENDING_MINUTES = 30 

function stockToRestore(items = []) {
  const back = {}
  for (const l of items) {
    if (l.type === 'gift') {
      for (const c of l.components || []) {
        back[c.productId] = (back[c.productId] || 0) + c.qty * l.qty
      }
    } else {
      back[l.productId] = (back[l.productId] || 0) + l.qty
    }
  }
  return back
}

export async function cancelUnpaidOrder(orderRef, reason) {
  return adminDb.runTransaction(async (tx) => {
    const snap = await tx.get(orderRef)
    if (!snap.exists) return 'missing'
    const order = snap.data()
    if (order.status === 'cancelled') return 'already'
    if (order.status !== 'awaiting_payment') return 'not_pending'

    const back = stockToRestore(order.items)
    const productRefs = Object.keys(back).map((id) => adminDb.collection('meltmade-products').doc(id))
    const productSnaps = productRefs.length ? await tx.getAll(...productRefs) : []

    productSnaps.forEach((s) => {
      if (s.exists) tx.update(s.ref, { product_quantity: FieldValue.increment(back[s.id]) })
    })
    tx.update(orderRef, {
      status: 'cancelled',
      paymentStatus: 'cancelled',
      cancelledAt: Date.now(),
      cancelReason: reason,
    })
    return 'cancelled'
  })
}

export async function expireStaleOrders() {
  const cutoff = Date.now() - PENDING_MINUTES * 60000
  const snap = await adminDb.collection('orders').where('status', '==', 'awaiting_payment').limit(25).get()
  for (const d of snap.docs) {
    if (d.data().createdAt < cutoff) await cancelUnpaidOrder(d.ref, 'expired')
  }
}