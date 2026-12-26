import { onAuthStateChanged, signOut } from 'firebase/auth';
import { createContext, useEffect, useState } from 'react'
import { _auth } from '../backend/Backend';
import toast from 'react-hot-toast';

export let authuser = createContext();

const UserContext = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(_auth, (userCred) => setUser(userCred));
    return unsub;
  }, []);

  function Logout() {
    signOut(_auth);
    toast.success("Logged out successfully")
  }

  return (
    <authuser.Provider value={{ user, Logout }}>
      {children}
    </authuser.Provider>
  )
}

export default UserContext