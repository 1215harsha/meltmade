import { put, BlobPreconditionFailedError } from '@vercel/blob'
import { currentUser, readData } from './auth.mjs'
import catalog from './catalog.json' with {type:'json'}
import { randomUUID } from 'node:crypto'

const path = 'store/transactions.json'
const reservation = 30 * 60 * 1000
function inventory(orders) {
  const stock = new Map(catalog.map(product=>[product.id,product.product_quantity]))
  for (const order of orders) {
    if (Date.parse(order.created)+reservation<=Date.now()) continue
    for (const [id,qty] of Object.entries(order.quantities)) stock.set(id,stock.get(id)-qty)
  }
  return stock
}
function receipt({id,items,total,payment,created}) {
  return {id,items,total,payment,created}
}
export default async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store')
  if (req.method==='GET') {
    const orders = (await readData(path))?.data || []
    if (req.query.stock) return res.json(Object.fromEntries(inventory(orders)))
    const user = await currentUser(req)
    if (req.query.mine) return res.json(user ? orders.filter(o=>o.owner===user.id).reverse().slice(0,30).map(receipt) : [])
    const id = req.query.id
    if (typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id)) return res.status(400).end()
    const order = orders.find(o=>o.id===id) || (await readData('orders/'+id))?.data
    if (!order || (order.owner && order.owner!==user?.id)) return res.status(404).end()
    return res.json(receipt(order))
  }
  if (req.method!=='POST'||req.headers['sec-fetch-site']==='cross-site') return res.status(405).end()
  const user = await currentUser(req)
  const requestId = req.body?.requestId
  if (typeof requestId!=='string'||!/^[a-f0-9-]{36}$/.test(requestId)) return res.status(400).end()
  for (let attempt=0; attempt<4; attempt++) {
    const state = await readData(path)
    const orders = state?.data || []
    const previous = orders.find(o=>o.requestId===requestId && o.owner===(user?.id || null))
    if (previous) return res.json(receipt(previous))
    const stock = inventory(orders)
    const before = new Map(stock)
    const lines = req.body?.lines;
    if (!Array.isArray(lines) || !lines.length || lines.length>100) return res.status(400).end();
    const items = [];
    let subtotal = 0;
    const wraps = new Map([['classic',0],['premium',99],['luxury',199]]);
    const valid = n=>Number.isInteger(n) && n>0 && n<=100;
    for (const line of lines) {
      if (!valid(line?.qty)) return res.status(400).end();
      const parts = line.components ?? [{productId:line.productId,qty:1}];
      if (!Array.isArray(parts) || !parts.length || parts.length>catalog.length) return res.status(400).end();
      if (line.components) {
        if (!wraps.has(line.wrap)) return res.status(400).end();
        subtotal += wraps.get(line.wrap)*line.qty;
        items.push(line.wrap+' gift box × '+line.qty);
      }
      for (const part of parts) {
        const product = catalog.find(p=>p.id===part?.productId);
        if (!product || !valid(part.qty)) return res.status(400).end();
        const count = line.qty*part.qty;
        if (count>stock.get(product.id)) return res.status(409).end();
        stock.set(product.id,stock.get(product.id)-count);
        subtotal += product.product_price*count;
        items.push(product.product_name+' × '+count);
      }
    }
    const total = subtotal+(subtotal>=1000?0:49);
  
    const quantities = {}
    for (const [id,qty] of stock) if (qty!==before.get(id)) quantities[id]=before.get(id)-qty
    const order = {id:randomUUID(),requestId,owner:user?.id||null,quantities,items,total,
      payment:'Simulated payment approved',created:new Date().toISOString()}
    try {
      await put(path,JSON.stringify([...orders,order]),{
        access:'private',addRandomSuffix:false,allowOverwrite:!!state,ifMatch:state?.etag
      })
      return res.status(201).json(receipt(order))
    } catch(error) {
      if (!(error instanceof BlobPreconditionFailedError) && state) throw error
    }
  }
  return res.status(409).end()
}
