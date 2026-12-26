import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../Context/CartContext'
import QtyControl from '../../Components/QtyControl'
import { DELIVERY_FEE, FREE_SHIPPING_ABOVE } from '../../utils/delivery'
import { useEffect } from 'react'
import { useCatalog } from '../Add_Products/StoreCatalog'
import { MdOutlineDelete } from "react-icons/md";

const Cart = () => {
  const { items, increase, decrease, remove, subtotal, syncStock, inCartQty } = useCart()
  const navigate = useNavigate()
  const products=useCatalog()
  useEffect(()=>{syncStock(products)},[products])
  const fee = subtotal >= FREE_SHIPPING_ABOVE ? 0 : DELIVERY_FEE


  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#F6EFE6] px-6 py-20 text-center text-[#2B1810]">
        <p className="mb-4 text-xl">Your cart is empty.</p>
        <Link to="/" className="font-bold text-[#C9A25B]">Browse chocolates →</Link>
      </div>
    )
  }

  return (
    <section className="min-h-screen bg-[#F6EFE6] px-4 py-10 text-[#2B1810]">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <h1 className="text-3xl font-bold">Your Cart</h1>
          {items.map((item) => (
            <div key={item.key} className="flex gap-4 rounded-lg bg-white p-4 shadow-sm">
              {item.img && <img src={item.img} alt={item.name} className="h-24 w-24 rounded object-cover" />}
              <div className="flex-1 space-y-1">
                {item.type === 'product' ? (
                  <Link to={`/product/${item.productId}`} className="font-bold hover:text-[#C9A25B]">{item.name}</Link>
                ) : (
                  <p className="font-bold">{item.name} <span className="text-sm font-normal text-[#5e4635]">({item.gift.occasion})</span></p>
                )}
                <p className="text-sm text-[#5e4635]">₹{item.price} each</p>

                {item.type === 'gift' && (
                  <div className="text-xs text-[#5e4635]">
                    <p>{item.gift.components.map((c) => `${c.name} × ${c.qty}`).join(', ')}</p>
                    <p className="italic">"{item.gift.description}"</p>
                  </div>
                )}

                <div className="flex items-center gap-4 pt-2">
                  {item.type === 'product' && (
                    <div className="w-32">
                      <QtyControl qty={item.qty} onInc={() => increase(item.key)} onDec={() => decrease(item.key)} />
                    </div>
                  )}
                  <button onClick={() => remove(item.key)} className="rounded-full p-2 text-2xl text-red-600 transition duration-200 hover:scale-110 hover:bg-red-50 hover:text-red-700" ><MdOutlineDelete /></button>
                </div>
              </div>
              <p className="font-bold">₹{item.price * item.qty}</p>
            </div>
          ))}
        </div>

        <aside className="h-fit space-y-3 rounded-lg bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold">Summary</h2>
          <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal}</span></div>
          <div className="flex justify-between"><span>Delivery</span><span>{fee === 0 ? 'Free' : `₹${fee}`}</span></div>
          <div className="flex justify-between border-t pt-3 text-lg font-bold"><span>Total</span><span>₹{subtotal + fee}</span></div>
          <button onClick={() => navigate('/checkout')} className="w-full rounded-md bg-[#2B1810] py-3 font-semibold text-[#F6EFE6] hover:bg-[#C9A25B] hover:text-[#2B1810]">
            Proceed to Checkout
          </button>
        </aside>
      </div>
    </section>
  )
}

export default Cart
