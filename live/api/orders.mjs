import { put, get } from '@vercel/blob';
import catalog from './catalog.json' with {type:'json'};
import { randomUUID } from 'node:crypto';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    const id = req.query.id;
    if (typeof id !== 'string' || !/^[a-f0-9-]{36}$/.test(id)) return res.status(400).end();
    const record = await get('orders/' + id, {access:'private'});
    if (!record) return res.status(404).end();
    return res.json(await new Response(record.stream).json());
  }
  if (req.method !== 'POST') return res.status(405).end();
  const lines = req.body?.lines;
  if (!Array.isArray(lines) || !lines.length || lines.length>100) return res.status(400).end();
  const stock = new Map(catalog.map(product=>[product.id, product.product_quantity]));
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
      if (count>stock.get(product.id)) return res.status(400).end();
      stock.set(product.id,stock.get(product.id)-count);
      subtotal += product.product_price*count;
      items.push(product.product_name+' × '+count);
    }
  }
  const total = subtotal+(subtotal>=1000?0:49);
  const id = randomUUID();
  const order = {id,items,total,payment:'Simulated payment approved',created:new Date().toISOString()};
  await put('orders/'+id, JSON.stringify(order), {access:'private',addRandomSuffix:false});
  return res.status(201).json(order);
}
