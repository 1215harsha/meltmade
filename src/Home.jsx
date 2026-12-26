import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import { PiCaretLeftBold, PiCaretRightBold } from 'react-icons/pi'
import { useCatalog } from './Pages/Add_Products/StoreCatalog'
import HomeBanner from './Components/HomeBanner/HomeBanner'
import { useCart } from './Context/CartContext'
import QtyControl from './Components/QtyControl'

const SECTIONS = [
  { title: 'Truffles', categories: ['truffles'] },
  { title: 'Chocolate Bars', categories: ['bars'] },
  { title: 'Gifts', categories: ['gift hampers', 'corporate gifting'] },
]

const ProductCard = ({ item }) => {
  const { addProduct, increase, decrease, qtyOf, availableOf } = useCart()
  const qty = qtyOf(item.id)
  const left = availableOf(item)
  const soldOut = Number(item.product_quantity) <= 0

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-md transition hover:-translate-y-1 hover:shadow-lg ">
      <Link to={`/product/${item.id}`}>
        <img src={item.product_img} alt={item.product_name} className="h-60 w-full object-cover" />
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link to={`/product/${item.id}`} className="block space-y-1">
          <h3 className="text-base font-bold text-[#2B1810]">{item.product_name}</h3>
          <p className="line-clamp-2 text-xs text-gray-600">{item.product_description}</p>
        </Link>

        <p className="text-xs text-gray-500">Product Code: {item.product_code}</p>

        <div className="flex items-center justify-between border-t border-gray-200 pt-2">
          <p className="text-lg font-bold text-[#2B1810]">₹{item.product_price}</p>
          <p className="text-xs text-gray-600">{item.product_weight} g</p>
        </div>

        <div className="flex justify-between text-[11px] text-gray-500">
          <span>{soldOut ? 'Out of stock' : left === 0 ? 'Max quantity in cart' : `Stock: ${left}`}</span>
          <span>Shelf Life: {item.product_shelf_life} days</span>
        </div>

        <div className="mt-auto">
          {qty > 0 ? (
            <QtyControl
              qty={qty}
              maxed={left === 0}
              onInc={() => increase(item.id, item.product_quantity)}
              onDec={() => decrease(item.id)}
            />
          ) : (
            <button
              disabled={left === 0}
              className="w-full rounded-md bg-[#2B1810] py-2 text-sm font-semibold text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => addProduct(item)}
            >
              {soldOut ? 'Sold Out' : left === 0 ? 'No more available' : 'Add to Cart'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
const arrowClass =
  'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#2B1810]/10 bg-white text-[#2B1810] shadow-lg transition hover:bg-[#2B1810] hover:text-[#F6EFE6]'
const ProductSection = ({ title, products }) => {
  const [swiper, setSwiper] = useState(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const sync = (s) => setEdge({ start: s.isBeginning, end: s.isEnd })

  return (
    <section className="mb-12 px-12">
      <div className="mb-5 border-b border-[#2B1810]/10 pb-3">
        <h2 className="text-2xl font-bold text-[#2B1810]">{title}</h2>
      </div>

      <div className="relative">
        {!edge.start && (
          <button
            type="button"
            aria-label={`Previous ${title}`}
            onClick={() => swiper?.slidePrev()}
            className={`${arrowClass} left-0 -translate-x-1/2`}
          >
            <PiCaretLeftBold />
          </button>
        )}

        {!edge.end && (
          <button
            type="button"
            aria-label={`Next ${title}`}
            onClick={() => swiper?.slideNext()}
            className={`${arrowClass} right-0 translate-x-1/2`}
          >
            <PiCaretRightBold />
          </button>
        )}

        <Swiper
          className="px-1 py-3"
          spaceBetween={24}
          grabCursor
          onSwiper={(s) => {
            setSwiper(s)
            sync(s)
          }}
          onSlideChange={sync}
          onResize={sync}
          onBreakpoint={sync}
          breakpoints={{
            0: { slidesPerView: 1.15, slidesPerGroup: 1 },
            640: { slidesPerView: 2, slidesPerGroup: 2 },
            1024: { slidesPerView: 3, slidesPerGroup: 3 },
          }}
        >
          {products.map((item) => (
            <SwiperSlide key={item.id} style={{ height: 'auto' }}>
              <ProductCard item={item} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  )
}

const Home = () => {
  const catalog = useCatalog()
  const [query,setQuery]=useState('')
  const [sort,setSort]=useState('')
  const data=catalog.filter(item=>
    [item.product_name,item.product_description,item.product_category].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  if(sort) data.sort((a,b)=>sort==='asc'?a.product_price-b.product_price:b.product_price-a.product_price)
  const catOf = (p) => String(p.product_category || '').trim().toLowerCase()

  const sections = SECTIONS.map((s) => ({
    title: s.title,
    products: data.filter((p) => s.categories.includes(catOf(p))),
  }))

  const known = SECTIONS.flatMap((s) => s.categories)
  const others = data.filter((p) => !known.includes(catOf(p)))
  if (others.length) sections.push({ title: 'More from MeltMade', products: others })

  return (
    <div className="min-h-screen bg-[#F6EFE6] px-6 py-10">
      <HomeBanner />
      <div id="products" className="flex flex-wrap items-center gap-4 py-8 text-[#2B1810]">
        <h2 className="text-3xl font-bold mr-auto">Our Products</h2>
        <input type="search" aria-label="Search chocolates" placeholder="Search chocolates" value={query}
          onChange={event=>setQuery(event.target.value)} className="min-w-0 rounded-lg bg-white px-4 py-3 border border-[#D8BFA0]"/>
        <select aria-label="Sort by price" value={sort} onChange={event=>setSort(event.target.value)}
          className="rounded-lg bg-white px-4 py-3 border border-[#D8BFA0]">
          <option value="">Featured</option><option value="asc">Price · Low to high</option><option value="desc">Price · High to low</option>
        </select>
      </div>

      {sections
        .filter((s) => s.products.length > 0)
        .map((s) => (
          <ProductSection key={s.title} title={s.title} products={s.products} />
        ))}

      {data.length === 0 && <p className="mt-10 text-center text-gray-500">No matches. Try “almond” or “truffle”.</p>}
    </div>
  )
}

export default Home
