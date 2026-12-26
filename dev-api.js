// Local testing only: runs the /api handlers without the Vercel CLI
import http from 'node:http'

const routes = {
  '/api/create-order': () => import('./api/create-order.js'),
  '/api/verify-payment': () => import('./api/verify-payment.js'),
  '/api/cancel-order': () => import('./api/cancel-order.js'),
}

http
  .createServer(async (req, res) => {
    const load = routes[req.url.split('?')[0]]
    if (!load) {
      res.statusCode = 404
      return res.end()
    }

    let raw = ''
    for await (const chunk of req) raw += chunk
    try { req.body = raw ? JSON.parse(raw) : {} } catch { req.body = {} }

    res.status = (code) => { res.statusCode = code; return res }
    res.json = (obj) => {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(obj))
    }

    try {
      const mod = await load()
      await mod.default(req, res)
    } catch (e) {
      console.error(e)
      res.status(500).json({ error: 'Server crashed: ' + e.message })
    }
  })
  .listen(3001, () => console.log('API running on http://localhost:3001'))