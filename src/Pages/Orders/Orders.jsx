import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authuser } from '../../Context/UserContext'
import { _auth } from '../../backend/Backend'
import { getMyOrders } from '../Add_Products/Product'
import { formatEtaWindow } from '../../utils/delivery'

const STATUS = {
  awaiting_payment: 'Awaiting payment',
  placed: 'Order placed',
  confirmed: 'Confirmed',
  preparing: 'Being prepared',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

const Orders = () => {
  const { user } = useContext(authuser)
  const [orders, setOrders] = useState(null)
  const [cancelling, setCancelling] = useState(null)

  useEffect(() => {
    if (user?.uid) getMyOrders(user.uid).then(setOrders).catch(() => setOrders([]))
  }, [user])

  async function cancelOrder(orderId) {
    if (!window.confirm('Cancel this order?')) return
    setCancelling(orderId)
    try {
      const token = await _auth.currentUser.getIdToken()
      const res = await fetch('/api/cancel-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ orderId }),
      })
      const text = await res.text()
      let data = {}
      try { data = text ? JSON.parse(text) : {} } catch { /* not JSON */ }
      if (!res.ok) throw new Error(data.error || 'Could not cancel the order')
      toast.success('Order cancelled')
      setOrders(await getMyOrders(user.uid))
    } catch (e) {
      toast.error(e.message)
    } finally {
      setCancelling(null)
    }
  }

  if (!user) return <p className="p-10 text-center text-[#2B1810]">Please <Link to="/login" className="font-bold text-[#C9A25B]">log in</Link> to see your orders.</p>
  if (orders === null) return <p className="p-10 text-center text-[#2B1810]">Loading…</p>

  return (
    <section className="min-h-screen bg-[#F6EFE6] px-4 py-10 text-[#2B1810]">
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-3xl font-bold">My Orders</h1>
        {orders.length === 0 && <p>No orders yet.</p>}
        {orders.map((o) => (
          <div key={o.id} className="space-y-2 rounded-lg bg-white p-5 shadow-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <p className="text-sm text-[#5e4635]">#{o.id.slice(0, 8).toUpperCase()} · {new Date(o.createdAt).toLocaleDateString('en-IN')}</p>
              <span className="rounded-full bg-[#C9A25B]/20 px-3 py-0.5 text-sm font-semibold">{STATUS[o.status] || o.status}</span>
            </div>
            {o.items.map((i, idx) => (
              <p key={idx} className="text-sm">
                {i.name} × {i.qty}
                {i.type === 'gift' && <span className="text-[#5e4635]"> ({i.components.map((c) => `${c.name} × ${c.qty}`).join(', ')})</span>}
              </p>
            ))}
            <div className="flex justify-between border-t pt-2 font-bold">
              <span>
                Total ({o.status === 'cancelled'
                  ? 'Cancelled'
                  : o.paymentMethod === 'cod'
                  ? 'Cash on delivery'
                  : o.paymentStatus === 'paid'
                  ? 'Paid'
                  : 'Payment pending'})
              </span>
              <span>₹{o.total}</span>
            </div>

            {!['delivered', 'cancelled'].includes(o.status) && o.status !== 'awaiting_payment' && (
              <p className="text-sm">Estimated delivery: <b>{formatEtaWindow(o.estimatedDeliveryAt)}</b></p>
            )}

            {o.status === 'awaiting_payment' && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <p className="text-xs text-[#5e4635]">Unpaid orders are cancelled automatically after 30 minutes.</p>
                <button
                  onClick={() => cancelOrder(o.id)}
                  disabled={cancelling === o.id}
                  className="rounded-md border border-red-600 px-4 py-1.5 text-sm font-semibold text-red-600 transition hover:bg-red-600 hover:text-white disabled:opacity-50"
                >
                  {cancelling === o.id ? 'Cancelling…' : 'Cancel order'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

export default Orders