import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProductById } from '../Add_Products/StoreCatalog'
import { useCart } from '../../Context/CartContext'
import QtyControl from '../../Components/QtyControl'

const ProductDetails = () => {
  const { id } = useParams()
  const [product, setProduct] = useState(undefined) // undefined = loading, null = not found
  const { addProduct, increase, decrease, qtyOf, availableOf } = useCart()

  useEffect(() => {
    getProductById(id).then(setProduct).catch(() => setProduct(null))
  }, [id])

  if (product === undefined) return <p className="p-10 text-center text-[#2B1810]">Loading…</p>
  if (product === null) {
    return (
      <div className="p-10 text-center text-[#2B1810]">
        Product not found. <Link to="/" className="font-bold text-[#C9A25B]">Back to shop</Link>
      </div>
    )
  }

  const qty = qtyOf(product.id)
  const left = availableOf(product)
  const soldOut = Number(product.product_quantity) <= 0

  return (
    <section className="min-h-screen bg-[#F6EFE6] px-6 py-10">
      <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-2">
        <img src={product.product_img} alt={product.product_name} className="w-full rounded-lg object-cover shadow-md" />

        <div className="space-y-5 text-[#2B1810]">
          <p className="text-sm uppercase tracking-wider text-[#C9A25B]">{product.product_category}</p>
          <h1 className="text-3xl font-bold">{product.product_name}</h1>
          <p className="text-3xl font-bold">₹{product.product_price}</p>
          <p className="leading-relaxed text-[#5e4635]">{product.product_description}</p>

          <dl className="grid grid-cols-2 gap-3 border-t border-[#2B1810]/10 pt-4 text-sm">
            <div><dt className="text-[#5e4635]">Weight</dt><dd className="font-semibold">{product.product_weight} g</dd></div>
            <div><dt className="text-[#5e4635]">Shelf life</dt><dd className="font-semibold">{product.product_shelf_life} days</dd></div>
            <div><dt className="text-[#5e4635]">Product code</dt><dd className="font-semibold">{product.product_code}</dd></div>
            <div><dt className="text-[#5e4635]">Availability</dt><dd className="font-semibold">{soldOut ? 'Out of stock' : `${product.product_quantity} in stock`}</dd></div>
          </dl>

          <div className="max-w-xs space-y-3">
            {qty > 0 ? (
              <>
                <QtyControl qty={qty} onInc={() => increase(product.id)} onDec={() => decrease(product.id)} />
                <Link to="/cart" className="block text-center font-semibold text-[#C9A25B] hover:text-[#2B1810]">Go to cart →</Link>
              </>
            ) : (
              <button
                disabled={soldOut}
                onClick={() => addProduct(product)}
                className="w-full rounded-md bg-[#C9A25B] py-3 font-semibold text-[#2B1810] transition hover:bg-[#B8913F] disabled:opacity-50"
              >
                {soldOut ? 'Sold Out' : 'Add to Cart'}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default ProductDetails
