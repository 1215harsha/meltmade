import {useState,useEffect} from 'react'
import catalog from '../../catalog.json'

export function useCatalog(){
  const [products,setProducts]=useState(catalog)
  useEffect(()=>{
    let active=true
    let loading=false
    async function refresh(){
      if(document.hidden||loading)return
      loading=true
      try{
        const response=await fetch('/api/orders?stock=1',{cache:'no-store'})
        if(!response.ok)return
        const stock=await response.json()
        if(active)setProducts(current=>current.every(p=>p.product_quantity===stock[p.id])?current:
          catalog.map(p=>({...p,product_quantity:stock[p.id]??p.product_quantity})))
      }catch{ /* Keep the last known inventory until the next poll. */ }
      finally{loading=false}
    }
    refresh()
    const timer=setInterval(refresh,15000)
    document.addEventListener('visibilitychange',refresh)
    return ()=>{active=false;clearInterval(timer);document.removeEventListener('visibilitychange',refresh)}
  },[])
  return products
}
