import { Link } from 'react-router-dom'

const BANNER_IMAGE = 'https://res.cloudinary.com/unqlfkku/image/upload/v1796821232/table-full-chocolates-other-sweets.jpg'

const HIGHLIGHTS = [
  { title: 'Made fresh to order', text: 'Small batches, never an assembly line' },
  { title: 'Real ingredients', text: 'Couverture chocolate, butter and roasted nuts' },
  { title: 'Free delivery', text: 'On orders above ₹1000' },
]

const HomeBanner = () => {
  function scrollToProducts() {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="relative isolate overflow-hidden bg-[#2B1810]">
      {BANNER_IMAGE && (
        <img
          src={BANNER_IMAGE}
          alt="A table full of handcrafted MeltMade chocolates"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
      )}
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#2B1810]/95 via-[#2B1810]/70 to-[#2B1810]/30" />

      <div className="mx-auto flex min-h-[75vh] max-w-7xl flex-col justify-center px-8 pb-10 pt-20">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-[#C9A25B]">
          Small-batch · Handmade · Fresh
        </p>

        <h1 className="max-w-2xl text-4xl font-extrabold leading-tight text-[#F6EFE6] md:text-6xl">
          Chocolate made slowly,{' '}
          <span className="text-[#C9A25B]">meant to be shared.</span>
        </h1>

        <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#F6EFE6]/85">
          MeltMade began in a home kitchen with a simple belief: chocolate tastes better when it is
          made with patience and care. Every truffle, bar and gift box is shaped, filled and packed by hand.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <button
            onClick={scrollToProducts}
            className="rounded-md bg-[#C9A25B] px-7 py-3 font-semibold text-[#2B1810] transition hover:bg-[#B8913F]"
          >
            Shop Chocolates
          </button>
          <Link
            to="/gifts"
            className="rounded-md border border-[#F6EFE6]/60 px-7 py-3 font-semibold text-[#F6EFE6] transition hover:border-[#C9A25B] hover:text-[#C9A25B]"
          >
            Build a Gift
          </Link>
        </div>

        <div className="mt-14 grid gap-6 border-t border-[#F6EFE6]/20 pt-6 sm:grid-cols-3">
          {HIGHLIGHTS.map((h) => (
            <div key={h.title}>
              <p className="font-semibold text-[#C9A25B]">{h.title}</p>
              <p className="text-sm text-[#F6EFE6]/75">{h.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HomeBanner