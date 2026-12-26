import { createContext, useContext, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

const CartContext = createContext()
export const useCart = () => useContext(CartContext)

const STORAGE_KEY = 'meltmade-cart'

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
    return saved
      .map((i) => (i.type === 'product' ? { ...i, qty: Math.min(i.qty, Number(i.stock) || 0) } : i))
      .filter((i) => i.qty > 0)
  } catch {
    return []
  }
}

const CartProvider = ({ children }) => {
  const [items, setItems] = useState(loadCart)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* storage unavailable */
    }
  }, [items])

  function inCartQty(productId) {
    return items.reduce((sum, i) => {
      if (i.type === 'product') return i.productId === productId ? sum + i.qty : sum
      const inGift = i.gift.components
        .filter((c) => c.productId === productId)
        .reduce((s, c) => s + c.qty * i.qty, 0)
      return sum + inGift
    }, 0)
  }

  const qtyOf = (productId) => items.find((i) => i.key === productId)?.qty || 0
  const availableOf = (product) =>
    Math.max(0, (Number(product.product_quantity) || 0) - inCartQty(product.id))

  function addProduct(product, qty = 1) {
    const stock = Number(product.product_quantity) || 0
    if (inCartQty(product.id) + qty > stock) {
      toast.error(stock === 0 ? 'Out of stock' : `Only ${stock} available`)
      return
    }
    const existing = items.find((i) => i.key === product.id)
    if (existing) {
      setItems(items.map((i) => (i.key === product.id ? { ...i, qty: i.qty + qty, stock } : i)))
    } else {
      setItems([
        ...items,
        {
          key: product.id,
          type: 'product',
          productId: product.id,
          name: product.product_name,
          img: product.product_img,
          price: Number(product.product_price),
          stock,
          qty,
        },
      ])
      toast.success('Added to cart')
    }
  }


  function addGift(gift) {
    for (const c of gift.components) {
      if (inCartQty(c.productId) + c.qty > c.stock) {
        toast.error(`Only ${c.stock} of ${c.name} available`)
        return false
      }
    }
    setItems([
      ...items,
      {
        key: `gift-${Date.now()}`,
        type: 'gift',
        name: 'Custom Gift Box',
        img: gift.components[0]?.img,
        price: gift.unitPrice,
        qty: 1,
        gift,
      },
    ])
    toast.success('Custom gift added to cart')
    return true
  }

  function increase(key, liveStock) {
    const item = items.find((i) => i.key === key)
    if (!item) return
    if (item.type === 'product') {
      const stock = Number(liveStock ?? item.stock) || 0
      if (inCartQty(item.productId) + 1 > stock) {
        toast.error(`Only ${stock} available`)
        return
      }
    }
    setItems(items.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i)))
  }

  function decrease(key) {
    setItems(
      items.flatMap((i) => {
        if (i.key !== key) return [i]
        return i.qty > 1 ? [{ ...i, qty: i.qty - 1 }] : []
      })
    )
  }

  function syncStock(products) {
    const byId = Object.fromEntries(products.map((p) => [p.id, p]))
    let changed = false
    const next = items.flatMap((i) => {
      if (i.type !== 'product') return [i]
      const p = byId[i.productId]
      if (!p) { changed = true; return [] }
      const stock = Number(p.product_quantity) || 0
      const qty = Math.min(i.qty, stock)
      if (qty < i.qty) changed = true
      return qty > 0 ? [{ ...i, stock, qty, price: Number(p.product_price) }] : []
    })
    setItems(next)
    if (changed) toast('Some items were adjusted to match current stock')
  }

  const remove = (key) => setItems(items.filter((i) => i.key !== key))
  const clear = () => setItems([])
  const count = items.reduce((s, i) => s + i.qty, 0)
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)

  return (
    <CartContext.Provider
      value={{
        items, addProduct, addGift, increase, decrease, remove, clear, syncStock,
        qtyOf, inCartQty, availableOf, count, subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export default CartProvider