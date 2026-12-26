import { Link } from 'react-router-dom'
const RESOURCES = [
  { label: 'Shop', to: '/' },
  { label: 'Gifts', to: '/gifts' },
  { label: 'Our Story', to: '/our-story' },
  { label: 'My Orders', to: '/orders' },
  { label: 'Cart', to: '/cart' },
]

const Footer = () => {
  return (
    <footer className="bg-[#2B1810] text-[#F6EFE6]">
      <div className="mx-auto grid max-w-7xl gap-10 px-8 py-14 md:grid-cols-3">

        <div>
          <h3 className="mb-3 text-2xl font-extrabold tracking-wider">MeltMade</h3>
          <p className="mb-5 max-w-xs text-sm leading-relaxed text-[#F6EFE6]/70">
            Explore handmade truffles, chocolate bars and custom gifts. Checkout uses test funds only.
          </p>
          <a className="underline" href="https://github.com/1215harsha/meltmade">View source on GitHub ↗</a>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold text-[#C9A25B]">Resources</h3>
          <ul className="space-y-2 text-sm">
            {RESOURCES.map((r) => (
              <li key={r.label}>
                <Link to={r.to} className="text-[#F6EFE6]/80 transition hover:text-[#C9A25B]">
                  {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-lg font-semibold text-[#C9A25B]">Test orders</h3>
          <p className="text-sm leading-relaxed">Stock refreshes every 15 seconds. Test orders reserve items for 30 minutes.
          Sign in before checkout to save receipts to your account.</p>
        </div>
      </div>

      <div className="border-t border-[#F6EFE6]/10 px-8 py-5 text-center text-xs text-[#F6EFE6]/60">
        {new Date().getFullYear()} MeltMade. All rights reserved. · Free shipping on orders above ₹1000 · Handcrafted in small batches
      </div>
    </footer>
  )
}

export default Footer
