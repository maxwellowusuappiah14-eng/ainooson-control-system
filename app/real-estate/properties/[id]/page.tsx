'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import PropertySlider from '@/components/PropertySlider'
import BackButton from '@/components/BackButton'

export default function PropertyDetailsPage() {
  const { id } = useParams()

  const [property, setProperty] = useState<any>(null)

  useEffect(() => {
    fetchProperty()
  }, [])

  const fetchProperty = async () => {
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      console.log(error)
      return
    }

    setProperty(data)
  }

  if (!property) {
    return <p className="p-6">Loading property...</p>
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <BackButton />

      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow p-6">

        {/* IMAGE SLIDER */}
        <PropertySlider images={property.images || []} />

        {/* DETAILS */}
        <div className="mt-6">
          <h1 className="text-2xl font-bold">{property.title}</h1>

          <p className="text-gray-500 mt-1">{property.location}</p>

          <p className="text-2xl text-blue-600 font-bold mt-3">
            GHS {Number(property.price).toLocaleString()}
          </p>
        </div>

        {/* WHATSAPP BUTTON */}
        <a
          href={`https://wa.me/233591385296?text=Hello,%20I%20am%20interested%20in%20this%20property:%20${property.title}`}
          target="_blank"
          className="block mt-6 bg-green-500 text-white text-center py-3 rounded-lg hover:bg-green-600 transition"
        >
          💬 Enquire on WhatsApp
        </a>

      </div>
    </main>
  )
}