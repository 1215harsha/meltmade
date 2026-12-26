[Live MeltMade](https://meltmade-1215harsha.vercel.app) — The React storefront uses a snapshot of 13 products, guest checkout and simulated payments. Orders are saved in private Vercel Blob storage. For deployment, build with npm run build, serve dist as public, and include live/api, live/package.json and vercel.json. The original Firebase and Razorpay integration notes follow for reference.

# MeltMade 🍫

A full-stack e-commerce web app for a handmade chocolate brand. Customers can browse chocolates, build a custom gift box, pay online or on delivery, and see an estimated delivery time based on their location.


> Payments run in Razorpay **test mode**. Use Razorpay's test cards, never a real card.
Card Number: 4895 1911 1111 1115
Expiry: 12/30 Code: 123
OTP: 1234(random 4-digit number) 

## Features

**Shopping**
- Product catalogue split into sections (Truffles, Chocolate Bars, Gifts) with Swiper carousels
- Product detail page with add-to-cart
- Cart saved in `localStorage`, with quantities capped at available stock (including chocolates inside gift boxes)
- Free delivery above ₹1000, shown with a progress bar in the cart

**Custom gifts**
- Customers describe the gift they want, pick chocolates, choose packaging and add a card message
- The gift is added to the cart as one customised item and priced on the server

**Checkout and orders**
- Email/password sign-up with email verification (Firebase Auth)
- Delivery address plus browser geolocation
- Estimated delivery window from distance (haversine formula), preparation time and travel time, with a delivery radius limit
- Payment by **Razorpay** (UPI, cards, netbanking) or **Cash on delivery**
- My Orders page with status, delivery estimate and a Cancel button for unpaid orders

**Admin**
- Add-product page with Cloudinary image upload, limited to the admin account by Firestore security rules

## Security and reliability

- Order totals are **recomputed on the server** from Firestore prices, so the browser can't change what it pays
- Razorpay payments are confirmed with an **HMAC signature check** on the server
- Orders are written only by the server (Firebase Admin SDK). Firestore rules block client writes to `orders`
- Stock is checked and reduced inside a **Firestore transaction**, which prevents overselling
- Abandoned online payments are cancelled automatically and their stock is restored (when the payment window is closed, or after 30 minutes)

## Tech stack

| Area | Tools |
|---|---|
| Frontend | React 19, Vite, React Router, Tailwind CSS, Swiper, react-hot-toast |
| Backend | Vercel serverless functions (`/api`), Node.js |
| Database and auth | Firebase Firestore, Firebase Authentication, Firebase Admin SDK |
| Payments | Razorpay |
| Images | Cloudinary |
| Hosting | Vercel |

Everything runs on free tiers (Firebase Spark plan, Vercel Hobby, Razorpay test mode).

## Project structure

```
meltmade/
├── api/                    # serverless functions (run on the server)
│   ├── _lib/               # firebaseAdmin.js, pricing.js, orders.js
│   ├── create-order.js
│   ├── verify-payment.js
│   └── cancel-order.js
├── src/
│   ├── Auth/               # Login, Register
│   ├── backend/            # Firebase and Cloudinary setup
│   ├── Components/         # Navbar, Footer, HomeBanner, QtyControl
│   ├── Context/            # UserContext, CartContext
│   ├── Pages/              # Add_Products, Product, Gifts, Cart, Checkout, Orders, Our_Story
│   ├── Routing/
│   └── utils/              # delivery.js, razorpay.js
├── dev-api.js              # runs /api locally (development only)
└── vercel.json
```

## Getting started

### 1. Install
```bash
git clone https://github.com/<your-username>/meltmade.git
cd meltmade
npm install
```

### 2. Environment variables
Create a `.env` file in the project root. Never commit it.

```dotenv
VITE_CLOUDINARY_CLOUD_NAME=
VITE_CLOUDINARY_UPLOAD_PRESET=
VITE_STORE_LAT=12.9716
VITE_STORE_LNG=77.5946
VITE_RAZORPAY_KEY_ID=rzp_test_...

# server only
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=
FIREBASE_SERVICE_ACCOUNT='{"type":"service_account", ...single line...}'
```

- Firebase web config goes in `src/backend/Backend.jsx`.
- `FIREBASE_SERVICE_ACCOUNT` comes from Firebase Console → Project settings → Service accounts → Generate new private key. Paste the JSON on one line.

### 3. Firestore rules
In Firebase Console → Firestore → Rules, allow public reads on `meltmade-products` and admin-only writes. Orders can be read by their owner and written only by the server.

### 4. Run locally
Use two terminals:

```bash
# Terminal 1: API
node --env-file=.env dev-api.js

# Terminal 2: website
npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` to port 3001.

### 5. Test payments
With Razorpay test keys, use card `4895 1911 1111 1115`, any future expiry and CVV, and any 4–10 digit OTP.

## Deployment (Vercel)

1. Push the repo to GitHub and import it in Vercel.
2. Add all environment variables above in Project → Settings → Environment Variables. Enter values without quotes.
3. Add the Vercel domain to Firebase → Authentication → Settings → Authorized domains.
4. Every `git push` to `main` redeploys automatically.

## Known limitations

- Delivery time is an estimate from straight-line distance, not road routing
- Order status changes (preparing, out for delivery, delivered) are made manually in Firestore. There is no admin orders screen yet
- Razorpay runs in test mode only
- Policy pages (privacy, refunds, shipping, terms) are not added yet

## Roadmap

- Admin dashboard for managing orders and stock
- Order status notifications by email
- Policy pages, then Razorpay live mode
- Product search and filters

