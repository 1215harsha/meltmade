import { get, put, del } from '@vercel/blob'
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const derive = promisify(scrypt)
const digest = text => createHash('sha256').update(text).digest('hex')
const options = { access:'private', addRandomSuffix:false }
const lifetime = 7 * 86400
const cookie = token => '__Host-melt='+token+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+(token ? lifetime : 0)
const sessionKey = req => {
  const token = req.cookies?.['__Host-melt']
  return /^[a-f0-9]{64}$/.test(token) ? 'sessions/'+digest(token) : null
}
export async function readData(path) {
  const record = await get(path, {access:'private', useCache:false})
  if (!record) return null
  return {data:await new Response(record.stream).json(), etag:record.blob.etag}
}
export async function currentUser(req) {
  const key = sessionKey(req)
  const session = key && (await readData(key))?.data
  return session?.expires > Date.now() ? session.user : null
}

const attempts = new Map()
export default async function auth(req,res) {
  res.setHeader('Cache-Control','private, no-store')
  if (req.method==='GET') return res.json({user:await currentUser(req)})
  if (req.method!=='POST' || !req.headers['content-type']?.startsWith('application/json') ||
      req.headers['sec-fetch-site']==='cross-site') return res.status(403).end()
  const {action,email,password,name} = req.body || {}
  if (action==='logout') {
    const key = sessionKey(req)
    if (key) await del(key)
    res.setHeader('Set-Cookie',cookie(''))
    return res.json({user:null})
  }
  const fail = message => res.status(400).json({message})
  if (!['login','register'].includes(action) || typeof email!=='string' || email.length>254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password!=='string' ||
      password.length<10 || password.length>128) return fail('Enter a valid email and a password of 10–128 characters.')
  const now = Date.now()
  for (const [ip,entry] of attempts) if (entry.until<now) attempts.delete(ip)
  const ip = req.headers['x-real-ip'] || req.socket.remoteAddress
  const entry = attempts.get(ip) || {until:now+60000,count:0}
  attempts.set(ip,entry)
  if (++entry.count>12) return res.status(429).json({message:'Please wait a minute and retry.'})
  const key = 'accounts/'+digest(email.trim().toLowerCase())
  const saved = (await readData(key))?.data
  const salt = saved?.salt || randomBytes(16).toString('hex')
  const hash = await derive(password,salt,64,{N:32768,r:8,p:3,maxmem:67108864})
  let user = saved?.user
  if (action==='register') {
    if (saved) return fail('This email is already registered. Please sign in.')
    if (typeof name!=='string'||!name.trim()||name.length>60) return fail('Enter your name.')
    user = {id:randomBytes(16).toString('hex'),displayName:name.trim()}
    await put(key,JSON.stringify({user,salt,hash:hash.toString('hex')}),{...options,allowOverwrite:false})
  } else if (!saved || !timingSafeEqual(hash,Buffer.from(saved.hash,'hex'))) {
    return fail('Check your email and password.')
  }
  const token = randomBytes(32).toString('hex')
  await put('sessions/'+digest(token),JSON.stringify({user,expires:now+lifetime*1000}),options)
  res.setHeader('Set-Cookie',cookie(token))
  return res.json({user})
}
