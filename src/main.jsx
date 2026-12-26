import { createRoot } from 'react-dom/client'
import './index.css'
import { RouterProvider } from 'react-router-dom'
import { routes } from './Routing/Routing.jsx'
import UserContext from './Context/UserContext.jsx'
import CartProvider from './Context/CartContext.jsx'

createRoot(document.getElementById('root')).render(
  <UserContext>
    <CartProvider>
      <RouterProvider router={routes} />
    </CartProvider>
  </UserContext>
)