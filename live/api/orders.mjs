import { put, get } from '@vercel/blob';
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
  const counts = req.body?.counts;
  const prices = [85,95,110,75];
  if (!Array.isArray(counts) || counts.length !== prices.length ||
      counts.some(n=>!Number.isInteger(n)||n<0||n>6)) return res.status(400).end();
  const size = counts.reduce((a,b)=>a+b,0);
  if (size < 1 || size > 6) return res.status(400).end();
  const total = counts.reduce((sum,n,i)=>sum+n*prices[i],0);
  const id = randomUUID();
  const order = {id,counts,total,payment:'Simulated payment approved',created:new Date().toISOString()};
  await put('orders/'+id, JSON.stringify(order), {access:'private',addRandomSuffix:false});
  return res.status(201).json(order);
}
