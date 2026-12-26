import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from './Context/CartContext'
import { shippingFee } from './utils/delivery'

const button = 'rounded bg-[#2B1810] text-white px-6 py-3 disabled:opacity-50'
const panel = 'max-w-2xl mx-auto p-8 min-h-[50vh] text-[#2B1810] space-y-5'

export function GuestCheckout() {
  const {items, subtotal, clear} = useCart()
  const navigate = useNavigate()
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  async function pay() {
    setBusy(true)
    try {
      const lines = items.map(item=>({
        qty:item.qty, productId:item.productId,
        wrap:item.gift?.wrap,
        components:item.gift?.components.map(({productId,qty})=>({productId,qty}))
      }))
      const response = await fetch('/api/orders', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({lines})
      })
      if (!response.ok) throw Error()
      const order = await response.json()
      try { localStorage.setItem('lastReceipt',order.id) } catch {}
      clear()
      navigate('/orders?id='+order.id)
    } catch {
      setError('Unable to confirm this order. Please check your cart.')
      setBusy(false)
    }
  }
  return <main className={panel}>
    <h1 className="text-3xl font-bold">Guest checkout</h1>
    {items.map(item=><p key={item.key}>{item.name} × {item.qty} · ₹{item.price*item.qty}</p>)}
    {items.length ? <>
      <p>Delivery · ₹{shippingFee(subtotal)}</p>
      <p>Test payment only. No money will be charged or goods shipped.</p>
      <button className={button} disabled={busy} onClick={pay}>{busy?'Saving…':'Pay ₹'+(subtotal+shippingFee(subtotal))+' with test funds'}</button>
      <p role="alert">{error}</p>
    </> : <Link to="/">Continue shopping</Link>}
  </main>
}

export function GuestOrders() {
  const [params,setParams] = useSearchParams()
  const id = params.get('id') || localStorage.getItem('lastReceipt') || ''
  const [order,setOrder] = useState(null)
  useEffect(()=>{
    if (!id) return
    const controller = new AbortController()
    setOrder(null)
    fetch('/api/orders?id='+encodeURIComponent(id),{signal:controller.signal})
      .then(response=>response.ok?response.json():false)
      .then(setOrder).catch(()=>{if(!controller.signal.aborted)setOrder(false)})
    return ()=>controller.abort()
  },[id])
  return <main className={panel}>
    <h1 className="text-3xl font-bold">My orders</h1>
    <form className="flex flex-wrap gap-2" onSubmit={event=>{
      event.preventDefault()
      setParams({id:event.target.elements.receipt.value.trim()})
    }}>
      <input className="border rounded p-3 grow min-w-0" name="receipt" placeholder="Order number" required defaultValue={id}/>
      <button className={button}>Find order</button>
    </form>
    {order===false && <p>Order unavailable. Check the order number.</p>}
    {order && <article className="break-words space-y-3">
      <h2 className="text-xl">{order.payment} · ₹{order.total}</h2>
      <p>Order number · {order.id}</p>
      {order.items?.map((item,i)=><p key={i}>{item}</p>)}
      <p>Keep this number to view your test order again.</p>
    </article>}
    <Link to="/">Continue shopping</Link>
  </main>
}
