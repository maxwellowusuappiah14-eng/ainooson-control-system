'use client'

import { useState } from 'react'
import { supabase } from '../../lib/supabase'
export default function UpdatePassword() {
  const [password, setPassword] = useState('')

  const handleUpdate = async () => {
    const { error } = await supabase.auth.updateUser({
      password,
    })

    if (error) {
      alert(error.message)
    } else {
      alert('Password updated ✅')
      window.location.href = '/login'
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white p-6 rounded shadow w-80">
        <h2 className="text-lg font-bold mb-4">Update Password</h2>

        <input
          type="password"
          placeholder="New Password"
          className="w-full border p-2 mb-4"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleUpdate}
          className="w-full bg-black text-white p-2"
        >
          Update Password
        </button>
      </div>
    </div>
  )
}