import {useContext,useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {authuser} from '../Context/UserContext'

export default function Account({register=false}){
  const {authenticate}=useContext(authuser)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const navigate=useNavigate()
  async function submit(event){
    event.preventDefault()
    const fields=Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    try{
      await authenticate({...fields,action:register?'register':'login'})
      navigate('/orders',{replace:true})
    }catch(err){setError(err.message)}
    finally{setBusy(false)}
  }
  const style='block w-full rounded-md border border-[#d9c5ad] p-3 mt-1 mb-4'
  return <main className="bg-[#F6EFE6] py-14 px-5 text-[#2B1810]">
    <form onSubmit={submit} className="bg-white rounded-2xl shadow-md p-8 max-w-md mx-auto">
      <h1 className="font-serif text-4xl mb-3">{register?'Create an account':'Welcome back'}</h1>
      <p className="mb-6">Save your test orders and view receipts across devices.</p>
      {register&&<label>Name<input className={style} name="name" autoComplete="name" maxLength={60} required/></label>}
      <label>Email<input className={style} name="email" type="email" autoComplete="email" required/></label>
      <label>Password<input className={style} name="password" type="password" autoComplete={register?'new-password':'current-password'} placeholder="At least 10 characters" minLength={10} maxLength={128} required/></label>
      <p role="alert" className="text-red-700">{error}</p>
      <button disabled={busy} className="w-full rounded-md bg-[#2B1810] py-3 text-white my-4">{busy?'Please wait…':register?'Register':'Login'}</button>
      <Link className="underline" to={register?'/login':'/register'}>{register?'Already registered? Login':'New to MeltMade? Register'}</Link>
    </form>
  </main>
}
