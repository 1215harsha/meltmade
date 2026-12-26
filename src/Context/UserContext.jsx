import { createContext } from 'react'
export const authuser = createContext({user:null})
export default function UserContext({children}) {
  return children
}
