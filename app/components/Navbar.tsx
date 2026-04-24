'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Home } from 'lucide-react'

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()

  const [openDropdown, setOpenDropdown] = useState<string | null>(null)

  const navItems = [
    { name: 'Dashboard', href: '/dashboard' },
    { name: 'Transport', href: '/transport' },
    { name: 'Car Imports', href: '/cars' },
    {
      name: 'Real Estate',
      href: '/real-estate',
      icon: <Home size={16} />,
      dropdown: [
        { name: 'Projects', href: '/real-estate' },
        { name: 'Properties', href: '/real-estate/properties' },
      ],
    },
  ]

  if (pathname === '/login') return null

  const handleLogout = async () => {
  router.push('/login') // 🔥 instant redirect first

  await supabase.auth.signOut() // then logout in background
}

  const toggleDropdown = (name: string) => {
    setOpenDropdown(openDropdown === name ? null : name)
  }

  return (
    <>
      <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">

          {/* LEFT */}
          <h1 className="text-lg font-bold text-black">
            Ainooson
          </h1>

          {/* CENTER */}
          <div className="flex gap-2 bg-gray-100 p-1 rounded-lg">

            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.href)

              // 🔽 DROPDOWN ITEM
              if (item.dropdown) {
                return (
                  <div
                    key={item.name}
                    className="relative"
                  >
                    {/* CLICKABLE (works on mobile + desktop) */}
                    <div
                      onClick={() => toggleDropdown(item.name)}
                      className={`px-4 py-2 text-sm rounded-md cursor-pointer flex items-center gap-2 ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-600 hover:bg-white hover:shadow'
                      }`}
                    >
                      {item.icon}
                      {item.name}
                    </div>

                    {openDropdown === item.name && (
                      <div className="absolute top-full left-0 mt-2 w-44 bg-white shadow-lg rounded-lg border z-50">
                        {item.dropdown.map((sub) => (
                          <Link
                            key={sub.name}
                            href={sub.href}
                            className="block px-4 py-2 text-sm hover:bg-gray-100"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )
              }

              // 🔽 NORMAL ITEM
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`px-4 py-2 text-sm rounded-md transition ${
                    isActive
                      ? 'bg-black text-white'
                      : 'text-gray-600 hover:bg-white hover:shadow'
                  }`}
                >
                  {item.name}
                </Link>
              )
            })}

          </div>

          {/* RIGHT */}
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded-md text-sm hover:bg-red-600 transition"
          >
            Logout
          </button>

        </div>
      </nav>

      {/* 💬 WHATSAPP FLOATING BUTTON */}
      <a
        href="https://wa.me/233591385296?text=Hello,%20I%20am%20interested%20in%20your%20properties"
        target="_blank"
        className="fixed bottom-6 right-6 bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-full shadow-lg z-50 transition flex items-center gap-2"
      >
        💬 Chat
      </a>
    </>
  )
}