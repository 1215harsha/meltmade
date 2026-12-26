import React, { useContext, useState } from 'react'
import { PiShoppingCartSimple, PiList, PiX } from "react-icons/pi";
import { Link } from 'react-router-dom';
import { authuser } from '../../Context/UserContext';
import { useCart } from '../../Context/CartContext';

const Navbar = () => {

  const { user, Logout } = useContext(authuser);
  const { count } = useCart();

  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  function validUser() {
    return (
      <>
        <Link
          to="/cart"
          className="relative text-2xl hover:text-[#C9A25B]"
          onClick={closeMenu}
        >
          <PiShoppingCartSimple />
          {count > 0 && (
            <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C9A25B] px-1 text-xs font-bold text-[#2B1810]">
              {count}
            </span>
          )}
        </Link>

        <Link to="/" className="hover:text-[#C9A25B]" onClick={closeMenu}>
          {user.displayName}
        </Link>

        <Link to="/orders" className="hover:text-[#C9A25B]" onClick={closeMenu}>
          My Orders
        </Link>

        <button
          onClick={() => {
            Logout();
            closeMenu();
          }}
          className="hover:text-[#C9A25B]"
        >
          Logout
        </button>
      </>
    );
  }

  function invalidUser() {
    return (
      <>
        <Link
          to="/login"
          className="hover:text-[#C9A25B] transition duration-300"
          onClick={closeMenu}
        >
          Login
        </Link>

        <Link
          to="/register"
          className="hover:text-[#C9A25B] transition duration-300"
          onClick={closeMenu}
        >
          Register
        </Link>

        <Link
          to="/cart"
          className="relative text-2xl hover:text-[#C9A25B]"
          onClick={closeMenu}
        >
          <PiShoppingCartSimple />
          {count > 0 && (
            <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C9A25B] px-1 text-xs font-bold text-[#2B1810]">
              {count}
            </span>
          )}
        </Link>
      </>
    );
  }

  return (
    <div className="w-full">

      <p className="bg-[#2B1810] text-[#F6EFE6] text-center px-2 py-2 text-xs sm:text-sm">
        Free Shipping on orders above Rs.1000 - Handcrafted in small batches
      </p>

      <nav className="bg-[#F6EFE6] px-4 md:px-8 py-4 md:py-5 shadow-md">

        <div className="max-w-7xl mx-auto flex items-center justify-between">

          <ul className="hidden md:flex items-center gap-5 lg:gap-8 text-[#2B1810] font-medium">
            <li>
              <Link to="/" className="hover:text-[#C9A25B] transition duration-300">
                Shop
              </Link>
            </li>

            <li>
              <Link to="/gifts" className="hover:text-[#C9A25B] transition duration-300">
                Gifts
              </Link>
            </li>

            <li>
              <Link to="/our-story" className="hover:text-[#C9A25B] transition duration-300">
                Our Story
              </Link>
            </li>
          </ul>

          <Link
            to="/"
            className="text-2xl md:text-3xl font-extrabold tracking-wider text-[#2B1810]"
          >
            MeltMade
          </Link>

          <div className="hidden md:flex items-center gap-4 lg:gap-7 text-[#2B1810] font-medium">
            {user?.emailVerified ? validUser() : invalidUser()}
          </div>

          <div className="flex md:hidden items-center gap-4 text-[#2B1810]">

            <Link to="/cart" className="relative text-2xl">
              <PiShoppingCartSimple />

              {count > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C9A25B] px-1 text-xs font-bold text-[#2B1810]">
                  {count}
                </span>
              )}
            </Link>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-3xl"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              {menuOpen ? <PiX /> : <PiList />}
            </button>

          </div>

        </div>

        {menuOpen && (
          <div className="md:hidden mt-4 border-t border-[#2B1810]/20 pt-4">

            <ul className="flex flex-col gap-4 text-[#2B1810] font-medium">

              <li>
                <Link to="/" onClick={closeMenu}>Shop</Link>
              </li>

              <li>
                <Link to="/gifts" onClick={closeMenu}>Gifts</Link>
              </li>

              <li>
                <Link to="/our-story" onClick={closeMenu}>Our Story</Link>
              </li>

              <div className="border-t border-[#2B1810]/20 pt-4 flex flex-col gap-4">

                {user?.emailVerified ? (
                  <>
                    <Link to="/" onClick={closeMenu}>
                      {user.displayName}
                    </Link>

                    <Link to="/orders" onClick={closeMenu}>
                      My Orders
                    </Link>

                    <button
                      onClick={() => {
                        Logout();
                        closeMenu();
                      }}
                      className="text-left"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={closeMenu}>Login</Link>
                    <Link to="/register" onClick={closeMenu}>Register</Link>
                  </>
                )}

              </div>

            </ul>

          </div>
        )}

      </nav>

    </div>
  )
}

export default Navbar
