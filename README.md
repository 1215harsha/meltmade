# MeltMade

[Browse the shop](https://meltmade-1215harsha.vercel.app/)

A React storefront for handmade chocolates. Search 13 products, sort by price, assemble a gift box, and check out as a guest or with an account. Test funds have no monetary value. Orders do not trigger fulfillment.

## Try the inventory flow

1. Open a product in two browser sessions. Register in one to keep a personal receipt history.
2. Add an item and complete a simulated payment. The server calculates the price, wrapping and delivery fee.
3. Check the other window. Visible catalog pages refresh every 15 seconds and on tab return. Test stock is reserved for 30 minutes.
4. Sign in again and open **My orders**. Guests can retrieve their own receipts by order number.

## Architecture

The React client uses Vite, Tailwind CSS, React Router and a persistent cart. The live functions in `live/api` store private account, session and transaction records in Vercel Blob. Passwords are salted and hashed with scrypt. Sessions use HTTP-only cookies.

A conditional write checks the transaction log version at checkout. Conflicting orders retry against current stock. A request identifier prevents duplicate submissions on retry. The shared log is designed for a small portfolio catalog. The original shop's inventory is independent.

## Build and deploy

Run `npm ci` and `npm run build` with Node.js 24. For the deployed configuration, place the contents of `dist/` in a deployment folder under `public/`, copy `live/api/`, `live/package.json` and `vercel.json` into that folder, then connect a private Vercel Blob store. Use the same catalog in `src/catalog.json` and `live/api/catalog.json`.

The earlier [Firebase and Razorpay implementation](FIREBASE.md) is retained for reference. The active checkout uses simulated payments.
