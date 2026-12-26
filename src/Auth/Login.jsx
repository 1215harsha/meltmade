import { signInWithEmailAndPassword } from 'firebase/auth'
import { useState } from 'react'
import { _auth } from '../backend/Backend'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const Login = () => {

    let [formData, setFormData] = useState({
        email: "",
        password: ""
    })

    let navigate = useNavigate()

    let [finalFormData, setFinalFormData] = useState({})

    function handleChange(e) {
        e.preventDefault()
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setFinalFormData(formData);
        try {
            let userData = await signInWithEmailAndPassword(_auth, formData.email, formData.password)
            console.log(userData);


            if (userData.user.emailVerified) {
                toast.success("User logged in successfully");
                navigate("/")
                setFormData({
                    email: "",
                    password: ""
                })
            } else {
                toast.error("User email not verified!")
            }

        } catch (error) {
            console.log(error);
            toast.error(error.message || "Something went wrong")
        }
        return 
    }

    return (
        <div className="min-h-screen bg-[#F6EFE6] flex items-center justify-center px-4">

            <form
                onSubmit={(e) => handleSubmit(e)}
                className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-[#2B1810]/10"
            >

                <h2 className="text-3xl font-bold text-[#2B1810] text-center mb-2">
                    Welcome Back
                </h2>

                <p className="text-[#2B1810]/60 text-center mb-8">
                    Login to your MeltMade account
                </p>

                <div className="mb-5">
                    <label className="block text-sm font-semibold text-[#2B1810] mb-2">
                        Email
                    </label>

                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={(e) => handleChange(e)}
                        placeholder="Enter your email"
                        className="w-full px-4 py-3 rounded-lg border border-[#2B1810]/20 bg-[#F6EFE6] text-[#2B1810] outline-none focus:border-[#C9A25B] focus:ring-2 focus:ring-[#C9A25B]/30 transition"
                    />
                </div>

                <div className="mb-7">
                    <label className="block text-sm font-semibold text-[#2B1810] mb-2">
                        Password
                    </label>

                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={(e) => handleChange(e)}
                        placeholder="Enter your password"
                        className="w-full px-4 py-3 rounded-lg border border-[#2B1810]/20 bg-[#F6EFE6] text-[#2B1810] outline-none focus:border-[#C9A25B] focus:ring-2 focus:ring-[#C9A25B]/30 transition"
                    />
                </div>

                <button
                    type="submit"
                    className="w-full bg-[#2B1810] text-[#F6EFE6] py-3 rounded-lg font-semibold hover:bg-[#C9A25B] hover:text-[#2B1810] transition duration-300 shadow-md"
                >
                    Login
                </button>

                <p className="text-center text-sm text-[#2B1810]/60 mt-6">
                    Welcome to <span className="font-bold text-[#C9A25B]">MeltMade</span>
                </p>

            </form>
        </div>
    )
}

export default Login
