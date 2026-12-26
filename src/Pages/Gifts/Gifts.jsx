import { useEffect, useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import { getProducts } from '../Add_Products/StoreCatalog'
import { useCart } from '../../Context/CartContext'
import { WRAP_OPTIONS } from '../../utils/delivery'

const OCCASIONS = ['Birthday', 'Anniversary', 'Festival', 'Thank you', 'Corporate', 'Other']
const inputClass =
  'w-full rounded-md border border-[#D8BFA0] bg-white px-3 py-2.5 text-[#2B1810] focus:outline-none focus:ring-2 focus:ring-[#C9A25B]'

const Gifts = () => {
  const [products, setProducts] = useState([])
  const [selected, setSelected] = useState({}) // { productId: qty }
  const [form, setForm] = useState({ occasion: 'Birthday', description: '', wrap: 'classic', cardMessage: '' })
  const { addGift, inCartQty } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    getProducts().then(setProducts).catch(console.error)
  }, [])

  const setField = (e) => setForm({ ...form, [e.target.name]: e.target.value })



  function change(p, delta) {
    const limit = Number(p.product_quantity) - inCartQty(p.id)
    const next = (selected[p.id] || 0) + delta
    if (next > limit) return toast.error(`Only ${Math.max(limit, 0)} available`)
    const copy = { ...selected }
    if (next <= 0) delete copy[p.id]
    else copy[p.id] = next
    setSelected(copy)
  }

  const chosen = useMemo(
    () => products.filter((p) => selected[p.id]).map((p) => ({ ...p, qty: selected[p.id] })),
    [products, selected]
  )
  const wrap = WRAP_OPTIONS.find((w) => w.id === form.wrap)
  const itemsTotal = chosen.reduce((s, p) => s + Number(p.product_price) * p.qty, 0)
  const total = itemsTotal + wrap.price

  function handleAdd() {
    if (chosen.length === 0) return toast.error('Pick at least one chocolate for your gift box')
    if (form.description.trim().length < 10) return toast.error('Tell us a bit more about the gift you have in mind')

    const added = addGift({
      components: chosen.map((p) => ({
        productId: p.id, name: p.product_name, img: p.product_img,
        qty: p.qty, price: Number(p.product_price), stock: Number(p.product_quantity),
      })),
      wrap: form.wrap,
      wrapPrice: wrap.price,
      occasion: form.occasion,
      description: form.description.trim(),
      cardMessage: form.cardMessage.trim(),
      unitPrice: total,
    })
    if (added) navigate('/cart')
    
  }

  return (
    <section className="min-h-screen bg-[#F6EFE6] px-4 py-10 text-[#2B1810]">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-2 text-3xl font-bold">Build your gift</h1>
        <p className="mb-8 text-[#5e4635]">Describe who it's for, pick your chocolates and we'll hand-pack it.</p>

        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-8">
            <div className="space-y-4 rounded-lg bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold">1. Tell us about the gift</h2>
              <div>
                <label className="mb-1 block text-sm font-medium">Occasion</label>
                <select name="occasion" value={form.occasion} onChange={setField} className={inputClass}>
                  {OCCASIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Describe the gift you want</label>
                <textarea
                  name="description"
                  rows={4}
                  value={form.description}
                  onChange={setField}
                  maxLength={500}
                  placeholder="e.g. A box for my mom's 60th birthday. She likes dark chocolate and nuts, no alcohol-based fillings. Gold and maroon theme."
                  className={inputClass}
                />
              </div>
            </div>

            <div className="space-y-4 rounded-lg bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold">2. Choose chocolates</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {products.map((p) => (
                  <div key={p.id} className="flex gap-3 rounded-md border border-[#D8BFA0] p-3">
                    <img src={p.product_img} alt={p.product_name} className="h-20 w-20 rounded object-cover" />
                    <div className="flex-1">
                      <p className="font-semibold">{p.product_name}</p>
                      <p className="text-sm text-[#5e4635]">₹{p.product_price}</p>
                      {Number(p.product_quantity) <= 0 ? (
                        <p className="mt-2 text-xs text-red-600">Out of stock</p>
                      ) : (
                        <div className="mt-2 flex items-center gap-3">
                          <button type="button" onClick={() => change(p, -1)} className="h-7 w-7 rounded bg-[#2B1810] text-white">−</button>
                          <span className="w-5 text-center font-semibold">{selected[p.id] || 0}</span>
                          <button type="button" onClick={() => change(p, 1)} className="h-7 w-7 rounded bg-[#2B1810] text-white">+</button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 rounded-lg bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold">3. Packaging & message</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {WRAP_OPTIONS.map((w) => (
                  <label
                    key={w.id}
                    className={`cursor-pointer rounded-md border p-3 text-center text-sm ${form.wrap === w.id ? 'border-[#C9A25B] bg-[#C9A25B]/10' : 'border-[#D8BFA0]'
                      }`}
                  >
                    <input type="radio" name="wrap" value={w.id} checked={form.wrap === w.id} onChange={setField} className="sr-only" />
                    <p className="font-semibold">{w.label}</p>
                    <p>{w.price === 0 ? 'Free' : `+ ₹${w.price}`}</p>
                  </label>
                ))}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Message on the card (optional)</label>
                <textarea name="cardMessage" rows={2} maxLength={200} value={form.cardMessage} onChange={setField} className={inputClass} />
              </div>
            </div>
          </div>

          <aside className="h-fit space-y-3 rounded-lg bg-white p-6 shadow-sm lg:sticky lg:top-6">
            <h2 className="text-xl font-bold">Your gift box</h2>
            {chosen.length === 0 && <p className="text-sm text-[#5e4635]">Nothing selected yet.</p>}
            {chosen.map((p) => (
              <div key={p.id} className="flex justify-between text-sm">
                <span>{p.product_name} × {p.qty}</span>
                <span>₹{Number(p.product_price) * p.qty}</span>
              </div>
            ))}
            <div className="flex justify-between text-sm"><span>{wrap.label}</span><span>₹{wrap.price}</span></div>
            <div className="flex justify-between border-t pt-3 text-lg font-bold"><span>Total</span><span>₹{total}</span></div>
            <p className="text-xs text-[#5e4635]">Custom gifts are made fresh, so delivery takes about a day.</p>
            <button onClick={handleAdd} className="w-full rounded-md bg-[#C9A25B] py-3 font-semibold text-[#2B1810] hover:bg-[#B8913F]">
              Add to Cart
            </button>
          </aside>
        </div>
      </div>
    </section>
  )
}

export default Gifts
