import { useContext, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authuser } from '../../Context/UserContext'
import { useCart } from '../../Context/CartContext'
import { _auth } from '../../backend/Backend'
import { loadRazorpay } from '../../utils/razorpay'
import {
  STORE, MAX_RADIUS_KM, DELIVERY_FEE, FREE_SHIPPING_ABOVE,
  haversineKm, estimateMinutes, formatEtaWindow,
} from '../../utils/delivery'

const inputClass =
  'w-full rounded-md border border-[#D8BFA0] bg-white px-3 py-2.5 text-[#2B1810] focus:outline-none focus:ring-2 focus:ring-[#C9A25B]'

// Releases the stock of an unpaid order. The server also does this after 30 minutes.
async function cancelPending(orderId, headers) {
  try {
    await fetch('/api/cancel-order', { method: 'POST', headers, body: JSON.stringify({ orderId }) })
  } catch {
    /* ignore: the server cleans up unpaid orders later */
  }
}

const Checkout = () => {
  const { user } = useContext(authuser)
  const { items, subtotal, clear } = useCart()
  const navigate = useNavigate()

  const [address, setAddress] = useState({
    name: user?.displayName || '', phone: '', line1: '', landmark: '', city: '', pincode: '',
  })
  const [location, setLocation] = useState(null)
  const [payment, setPayment] = useState('online')
  const [placing, setPlacing] = useState(false)

  const hasGift = items.some((i) => i.type === 'gift')
  const fee = subtotal >= FREE_SHIPPING_ABOVE ? 0 : DELIVERY_FEE
  const total = subtotal + fee

  const estimate = useMemo(() => {
    if (!location) return null
    const distanceKm = haversineKm(STORE, location)
    return { distanceKm, outOfRange: distanceKm > MAX_RADIUS_KM, etaMs: Date.now() + estimateMinutes(distanceKm, hasGift) * 60000 }
  }, [location, hasGift])

  const setField = (e) => setAddress({ ...address, [e.target.name]: e.target.value })

  function useMyLocation() {
    if (!navigator.geolocation) return toast.error('Location is not supported on this device')
    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => toast.error('Could not get your location. Please allow location access and try again.'),
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  async function placeOrder(e) {
    e.preventDefault()
    if (!location) return toast.error('Please share your location so we can estimate delivery')
    if (estimate?.outOfRange) return toast.error(`We deliver only within ${MAX_RADIUS_KM} km`)

    setPlacing(true)
    try {
      const token = await _auth.currentUser.getIdToken()
      const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }

      const res = await fetch('/api/create-order', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          paymentMethod: payment,
          address,
          location,
          items: items.map((i) =>
            i.type === 'gift'
              ? {
                  type: 'gift', qty: i.qty,
                  gift: {
                    components: i.gift.components.map((c) => ({ productId: c.productId, qty: c.qty })),
                    wrap: i.gift.wrap, occasion: i.gift.occasion,
                    description: i.gift.description, cardMessage: i.gift.cardMessage,
                  },
                }
              : { type: 'product', productId: i.productId, qty: i.qty }
          ),
        }),
      })

      // read the reply safely: an empty or non-JSON reply gives a readable error
      const text = await res.text()
      let order = {}
      try { order = text ? JSON.parse(text) : {} } catch { /* not JSON */ }
      if (!res.ok || !order.orderId) {
        throw new Error(order.error || `Server error (${res.status}). Is the /api server running?`)
      }

      if (payment === 'cod') {
        clear()
        toast.success('Order placed!')
        return navigate('/orders')
      }

      const loaded = await loadRazorpay()
      if (!loaded) {
        await cancelPending(order.orderId, headers)
        throw new Error('Could not load the payment window. Check your connection.')
      }

      let paid = false // becomes true once Razorpay reports a successful payment

      const rzp = new window.Razorpay({
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: 'INR',
        name: 'MeltMade',
        description: 'Handmade chocolates',
        order_id: order.razorpayOrderId,
        prefill: { name: address.name, email: user.email, contact: address.phone },
        theme: { color: '#C9A25B' },
        handler: async (resp) => {
          paid = true // first line: closing the popup after paying must not cancel
          try {
            const v = await fetch('/api/verify-payment', {
              method: 'POST',
              headers,
              body: JSON.stringify({ orderId: order.orderId, ...resp }),
            })
            if (!v.ok) {
              const t = await v.text()
              let msg = 'Payment verification failed'
              try { msg = JSON.parse(t).error || msg } catch { /* not JSON */ }
              throw new Error(msg)
            }
            clear()
            toast.success('Payment successful! Order confirmed.')
            navigate('/orders')
          } catch (err) {
            setPlacing(false)
            toast.error(err.message || 'Payment verification failed. Contact us with your payment ID.')
          }
        },
        modal: {
          ondismiss: () => {
            setPlacing(false)
            toast('Payment cancelled')
            if (!paid) cancelPending(order.orderId, headers)
          },
        },
      })

      // a failed attempt: the customer can retry inside the popup
      rzp.on('payment.failed', (r) => toast.error(r.error?.description || 'Payment failed, please try again'))

      rzp.open()
      return
    } catch (err) {
      toast.error(err.message || 'Something went wrong')
    }
    setPlacing(false)
  }

  if (!user?.emailVerified) {
    return (
      <div className="min-h-screen bg-[#F6EFE6] p-10 text-center text-[#2B1810]">
        Please <Link to="/login" className="font-bold text-[#C9A25B]">log in</Link> with a verified email to check out.
      </div>
    )
  }
  if (items.length === 0) {
    return <div className="min-h-screen bg-[#F6EFE6] p-10 text-center text-[#2B1810]">Your cart is empty.</div>
  }

  return (
    <section className="min-h-screen bg-[#F6EFE6] px-4 py-10 text-[#2B1810]">
      <form onSubmit={placeOrder} className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <div className="space-y-4 rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold">Delivery address</h2>
            <input name="name" value={address.name} onChange={setField} placeholder="Full name" className={inputClass} required />
            <input name="phone" value={address.phone} onChange={setField} placeholder="10-digit phone number" inputMode="numeric" maxLength={10} className={inputClass} required />
            <input name="line1" value={address.line1} onChange={setField} placeholder="House / flat, street, area" className={inputClass} required />
            <input name="landmark" value={address.landmark} onChange={setField} placeholder="Landmark (optional)" className={inputClass} />
            <div className="grid gap-4 sm:grid-cols-2">
              <input name="city" value={address.city} onChange={setField} placeholder="City" className={inputClass} required />
              <input name="pincode" value={address.pincode} onChange={setField} placeholder="Pincode" inputMode="numeric" maxLength={6} className={inputClass} required />
            </div>
          </div>

          <div className="space-y-3 rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold">Delivery location</h2>
            <button type="button" onClick={useMyLocation} className="rounded-md bg-[#2B1810] px-4 py-2 text-[#F6EFE6] hover:bg-[#C9A25B] hover:text-[#2B1810]">
              📍 {location ? 'Update my location' : 'Use my current location'}
            </button>
            {estimate && (
              <div className="rounded-md bg-[#C9A25B]/10 p-3 text-sm">
                {estimate.outOfRange ? (
                  <p className="font-semibold text-red-700">Sorry, you're {estimate.distanceKm.toFixed(1)} km away. We deliver only within {MAX_RADIUS_KM} km.</p>
                ) : (
                  <>
                    <p>Distance from our kitchen: <b>{estimate.distanceKm.toFixed(1)} km</b></p>
                    <p>Estimated delivery: <b>{formatEtaWindow(estimate.etaMs)}</b></p>
                    {hasGift && <p className="text-xs text-[#5e4635]">Includes a day to craft your custom gift.</p>}
                  </>
                )}
              </div>
            )}
            <p className="text-xs text-[#5e4635]">Your location is used only to estimate delivery and to find your door.</p>
          </div>

          <div className="space-y-3 rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold">Payment</h2>
            {[
              { id: 'online', label: 'Pay online (UPI / Card / Netbanking)' },
              { id: 'cod', label: 'Cash on delivery' },
            ].map((o) => (
              <label key={o.id} className="flex cursor-pointer items-center gap-3">
                <input type="radio" name="payment" checked={payment === o.id} onChange={() => setPayment(o.id)} />
                {o.label}
              </label>
            ))}
          </div>
        </div>

        <aside className="h-fit space-y-3 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">Order summary</h2>
          {items.map((i) => (
            <div key={i.key} className="flex justify-between text-sm">
              <span>{i.name} × {i.qty}</span><span>₹{i.price * i.qty}</span>
            </div>
          ))}
          <div className="flex justify-between border-t pt-3 text-sm"><span>Subtotal</span><span>₹{subtotal}</span></div>
          <div className="flex justify-between text-sm"><span>Delivery</span><span>{fee === 0 ? 'Free' : `₹${fee}`}</span></div>
          <div className="flex justify-between border-t pt-3 text-lg font-bold"><span>Total</span><span>₹{total}</span></div>
          <button disabled={placing} className="w-full rounded-md bg-[#C9A25B] py-3 font-semibold text-[#2B1810] hover:bg-[#B8913F] disabled:opacity-50">
            {placing ? 'Please wait…' : payment === 'cod' ? 'Place Order' : `Pay ₹${total}`}
          </button>
        </aside>
      </form>
    </section>
  )
}

export default Checkout