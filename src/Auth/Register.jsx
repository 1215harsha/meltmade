import { useState } from 'react'
import { _auth } from '../backend/Backend'
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from 'firebase/auth'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const Register = () => {

    let [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    })

    let [formFinalData, setFormFinalData] = useState({})

    let navigate = useNavigate()

    function handleChange(e) {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    async function handleSubmit(e) {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            toast.error("Passwords do not match!")
            return;
        }

        setFormFinalData(formData)

        try {
            let userData = await createUserWithEmailAndPassword(
                _auth,
                formData.email,
                formData.password
            );

            await updateProfile(userData.user, {
                displayName: formData.name
            });

            await sendEmailVerification(userData.user);

            toast.success("Sent Email Verification!");

            setFormData({
                name: "",
                email: "",
                password: "",
                confirmPassword: ""
            });

            navigate("/login");

        } catch (error) {
            toast.error(error.message || "Something Went Wrong!")
        }
    }

    
    

    return (
        <div className="min-h-screen bg-[#F6EFE6] flex items-center justify-center px-4 py-10">

            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-[#2B1810]/10"
            >

                <h2 className="text-3xl font-bold text-[#2B1810] text-center mb-2">
                    Create Account
                </h2>

                <p className="text-[#2B1810]/60 text-center mb-8">
                    Join MeltMade and get started
                </p>
        
                <div className="mb-5">
                    <label className="block text-sm font-semibold text-[#2B1810] mb-2">
                        Full Name
                    </label>

                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter your full name"
                        className="w-full px-4 py-3 rounded-lg border border-[#2B1810]/20 bg-[#F6EFE6] text-[#2B1810] outline-none focus:border-[#C9A25B] focus:ring-2 focus:ring-[#C9A25B]/30 transition"
                    />
                </div>

                <div className="mb-5">
                    <label className="block text-sm font-semibold text-[#2B1810] mb-2">
                        Email
                    </label>

                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your email"
                        className="w-full px-4 py-3 rounded-lg border border-[#2B1810]/20 bg-[#F6EFE6] text-[#2B1810] outline-none focus:border-[#C9A25B] focus:ring-2 focus:ring-[#C9A25B]/30 transition"
                    />
                </div>

                <div className="mb-5">
                    <label className="block text-sm font-semibold text-[#2B1810] mb-2">
                        Password
                    </label>

                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Create a password"
                        className="w-full px-4 py-3 rounded-lg border border-[#2B1810]/20 bg-[#F6EFE6] text-[#2B1810] outline-none focus:border-[#C9A25B] focus:ring-2 focus:ring-[#C9A25B]/30 transition"
                    />
                </div>

                <div className="mb-7">
                    <label className="block text-sm font-semibold text-[#2B1810] mb-2">
                        Confirm Password
                    </label>

                    <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        placeholder="Confirm your password"
                        className="w-full px-4 py-3 rounded-lg border border-[#2B1810]/20 bg-[#F6EFE6] text-[#2B1810] outline-none focus:border-[#C9A25B] focus:ring-2 focus:ring-[#C9A25B]/30 transition"
                    />
                </div>

                <button
                    type="submit"
                    className="w-full bg-[#2B1810] text-[#F6EFE6] py-3 rounded-lg font-semibold hover:bg-[#C9A25B] hover:text-[#2B1810] transition duration-300 shadow-md"
                >
                    Create Account
                </button>

                <p className="text-center text-sm text-[#2B1810]/60 mt-6">
                    Already have an account?{" "}
                    <span
                        onClick={() => navigate("/login")}
                        className="font-bold text-[#C9A25B] cursor-pointer hover:text-[#2B1810] transition"
                    >
                        Login
                    </span>
                </p>

                <p className="text-center text-sm text-[#2B1810]/60 mt-3">
                    Welcome to <span className="font-bold text-[#C9A25B]">MeltMade</span>
                </p>

            </form>
        </div>
    )
}

export default Register
