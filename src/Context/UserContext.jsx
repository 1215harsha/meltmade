import {createContext,useState,useEffect} from 'react'
import toast from 'react-hot-toast'

export const authuser = createContext(null)
export default function UserContext({children}) {
  const [user,setUser] = useState(null)
  useEffect(()=>{
    const controller = new AbortController()
    fetch('/api/auth',{signal:controller.signal}).then(r=>r.json()).then(data=>setUser(data.user)).catch(()=>{})
    return ()=>controller.abort()
  },[])
  async function authenticate(credentials) {
    const response = await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(credentials)})
    const data = await response.json().catch(()=>({message:'Account service unavailable. Please retry.'}))
    if (!response.ok) throw Error(data.message)
    setUser(data.user)
  }
  function Logout(){
    authenticate({action:'logout'}).then(()=>toast.success('Signed out')).catch(()=>toast.error('Sign out failed. Please retry.'))
  }
  return <authuser.Provider value={{user,Logout,authenticate}}>{children}</authuser.Provider>
}
