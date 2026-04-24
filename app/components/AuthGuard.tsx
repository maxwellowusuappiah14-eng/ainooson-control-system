'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useRouter, usePathname } from 'next/navigation'


export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser()

      const publicRoutes = ['/login', '/signup', '/update-password']

      if (!data.user && !publicRoutes.includes(pathname)) {
        router.push('/login')
        return
      }

      if (data.user && publicRoutes.includes(pathname)) {
        router.push('/dashboard')
        return
      }

      setLoading(false)
    }

    checkUser()
  }, [pathname])

  if (loading) {
    return <p className="p-6">Loading...</p>
  }

  return <>{children}</>
}