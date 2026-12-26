import { Link } from 'react-router-dom'
import { FaInstagram, FaFacebookF, FaYoutube, FaWhatsapp } from 'react-icons/fa'
import { PiMapPinLight, PiPhoneLight, PiEnvelopeSimpleLight } from 'react-icons/pi'

const SOCIALS = [
  { name: 'Instagram', href: 'https://www.google.com', Icon: FaInstagram },
  { name: 'Facebook', href: 'https://www.google.com', Icon: FaFacebookF },
  { name: 'YouTube', href: 'https://www.google.com', Icon: FaYoutube },
  { name: 'WhatsApp', href: 'https://www.google.com', Icon: FaWhatsapp },
]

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
            Follow MeltMade on your favourite social media sites to stay updated about the latest offers and products.
          </p>
          <div className="flex gap-3">
            {SOCIALS.map(({ name, href, Icon }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F6EFE6]/30 text-lg transition hover:border-[#C9A25B] hover:bg-[#C9A25B] hover:text-[#2B1810]"
              >
                <Icon />
              </a>
            ))}
          </div>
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
          <h3 className="mb-4 text-lg font-semibold text-[#C9A25B]">Contact</h3>
          <ul className="space-y-3 text-sm text-[#F6EFE6]/80">
            <li className="flex gap-3">
              <PiMapPinLight className="mt-0.5 shrink-0 text-xl text-[#C9A25B]" />
              <span>MeltMade Kitchen, 12 Demo Street, Bengaluru, Karnataka 560001, India</span>
            </li>
            <li className="flex gap-3">
              <PiPhoneLight className="mt-0.5 shrink-0 text-xl text-[#C9A25B]" />
              <a href="tel:+910000000000" className="hover:text-[#C9A25B]">+91 00000 00000</a>
            </li>
            <li className="flex gap-3">
              <PiEnvelopeSimpleLight className="mt-0.5 shrink-0 text-xl text-[#C9A25B]" />
              <a href="mailto:hello@meltmade.example" className="hover:text-[#C9A25B]">hello@meltmade.example</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#F6EFE6]/10 px-8 py-5 text-center text-xs text-[#F6EFE6]/60">
        {new Date().getFullYear()} MeltMade. All rights reserved. · Free shipping on orders above ₹1000 · Handcrafted in small batches
      </div>
    </footer>
  )
}

export default Footer