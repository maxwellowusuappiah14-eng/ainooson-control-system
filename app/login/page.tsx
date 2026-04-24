'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../lib/supabase'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setMessage(error.message)
      setLoading(false)
      return
    }

    setLoading(false)
    router.push('/dashboard')
  }

  const handleForgotPassword = async () => {
  if (!email) {
    alert('Enter your email first')
    return
  }

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: 'http://localhost:3000/update-password',
  })

  if (error) {
    alert(error.message)
  } else {
    alert('Password reset email sent 📧')
  }
}

 return (
  <div className="min-h-screen flex">

    {/* 🔥 LEFT SIDE (BRANDING) */}
    <div className="hidden md:flex w-1/2 bg-black text-white flex-col items-center justify-center p-10">
      
      <img
        src="/logo.jpeg"
        alt="Company Logo"
        className="w-48 mb-6"
      />

      <h1 className="text-3xl font-bold mb-3 text-center">
        Ainooson Control System
      </h1>

      <p className="text-gray-300 text-center max-w-sm">
        Manage your transport, properties, sales and business operations in one powerful system.
      </p>
    </div>

    {/* 🔥 RIGHT SIDE (LOGIN) */}
    <div className="w-full md:w-1/2 flex items-center justify-center bg-gray-100 p-6">
      
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

        <h2 className="text-2xl font-bold mb-6 text-center">
          Welcome Back 👋
        </h2>

        <form onSubmit={handleLogin} className="space-y-4">

          <input
            type="email"
            placeholder="Email"
            className="w-full p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black"
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black"
            onChange={(e) => setPassword(e.target.value)}
          />

<div className="flex items-center justify-between text-sm">

  {/* ✅ REMEMBER ME */}
  <label className="flex items-center gap-2">
    <input
      type="checkbox"
      className="accent-black"
    />
    Remember me
  </label>

  {/* ✅ FORGOT PASSWORD */}
  <button
    type="button"
    onClick={handleForgotPassword}
    className="text-blue-600 hover:underline"
  >
    Forgot password?
  </button>
</div>

          <button
            type="submit"
            className="w-full bg-black text-white p-3 rounded-lg hover:bg-gray-900 transition"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

<p className="text-sm text-center mt-4">
  Don’t have an account?{' '}
  <span
    onClick={() => router.push('/signup')}
    className="text-blue-600 cursor-pointer"
  >
    Sign up
  </span>
</p>

        {message && (
          <p className="text-red-500 text-sm mt-4 text-center">{message}</p>
        )}
      </div>
    </div>
  </div>
)
}