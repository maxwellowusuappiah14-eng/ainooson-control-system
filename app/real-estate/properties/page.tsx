'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import BackButton from '@/components/BackButton'
import PropertySlider from '@/components/PropertySlider'
import Link from 'next/link'

export default function PropertiesPage() {
  const [title, setTitle] = useState('')
  const [location, setLocation] = useState('')
  const [price, setPrice] = useState('')

  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])

  const [properties, setProperties] = useState<any[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)

  useEffect(() => {
    fetchProperties()
  }, [])

  const fetchProperties = async () => {
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.log(error)
      return
    }

    setProperties(data || [])
  }

  const uploadImage = async (file: File | null) => {
    if (!file) return null

    const fileName = `${Date.now()}-${file.name}`

    const { error } = await supabase.storage
      .from('properties')
      .upload(fileName, file)

    if (error) {
      alert(error.message)
      return null
    }

    return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/properties/${fileName}`
  }

  const addProperty = async () => {
    if (!title || !location || !price || imageFiles.length === 0) {
      alert('Please fill all fields')
      return
    }

    const imageUrls: string[] = []

    for (const file of imageFiles) {
      const url = await uploadImage(file)
      if (url) imageUrls.push(url)
    }

    const { error } = await supabase.from('properties').insert([
      {
        title,
        location,
        price: Number(price),
        images: imageUrls,
      },
    ])

    if (error) {
      console.log(error)
      alert(error.message)
      return
    }

    alert('Property added ✅')

    resetForm()
    fetchProperties()
  }

  const updateProperty = async (id: number) => {
    let imageUrls = properties.find((p) => p.id === id)?.images || []

    if (imageFiles.length > 0) {
      imageUrls = []

      for (const file of imageFiles) {
        const url = await uploadImage(file)
        if (url) imageUrls.push(url)
      }
    }

    const { error } = await supabase
      .from('properties')
      .update({
        title,
        location,
        price: Number(price),
        images: imageUrls,
      })
      .eq('id', id)

    if (error) {
      alert('Update failed ❌')
      return
    }

    alert('Updated ✅')

    resetForm()
    fetchProperties()
  }

  const deleteProperty = async (id: number) => {
    if (!confirm('Delete this property?')) return

    const { error } = await supabase
      .from('properties')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Delete failed ❌')
      return
    }

    fetchProperties()
  }

  const resetForm = () => {
    setEditingId(null)
    setTitle('')
    setLocation('')
    setPrice('')
    setImageFiles([])
    setImagePreviews([])
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <BackButton />

      <h1 className="text-3xl font-bold mb-6">Properties</h1>

      {/* FORM */}
      <div className="bg-white p-6 rounded-2xl shadow mb-8">
        <h2 className="text-xl font-semibold mb-4">
          {editingId ? 'Edit Property' : 'Add Property'}
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          <input
            type="text"
            placeholder="Property Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border p-3 rounded"
          />

          <input
            type="text"
            placeholder="Location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="border p-3 rounded"
          />

          <input
            type="number"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="border p-3 rounded"
          />
        </div>

        {/* IMAGE UPLOAD */}
        <div className="mt-4">
          <label className="flex flex-col items-center justify-center gap-2 cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-black transition">
            <span className="text-sm text-gray-500">
              Upload multiple property images
            </span>

            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const files = Array.from(e.target.files || [])
                setImageFiles(files)

                const previews = files.map((file) =>
                  URL.createObjectURL(file)
                )
                setImagePreviews(previews)
              }}
            />
          </label>

          {imagePreviews.length > 0 && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {imagePreviews.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`Preview ${i + 1}`}
                  className="w-20 h-20 object-cover rounded border"
                />
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() =>
            editingId ? updateProperty(editingId) : addProperty()
          }
          className="bg-black text-white p-3 rounded mt-4 w-full"
        >
          {editingId ? 'Update Property' : 'Add Property'}
        </button>
      </div>

      {/* PROPERTY CARDS */}
      <h2 className="text-2xl font-bold mb-4">Available Properties</h2>

      {properties.length === 0 ? (
        <p>No properties yet</p>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {properties.map((p) => (
            <Link href={`/real-estate/properties/${p.id}`} key={p.id}>
              <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition cursor-pointer">

                <PropertySlider images={p.images || []} />

                <div className="p-4">
                  <h3 className="text-lg font-bold">{p.title}</h3>
                  <p className="text-gray-500 text-sm">{p.location}</p>

                  <p className="text-blue-600 font-bold mt-2">
                    GHS {Number(p.price).toLocaleString()}
                  </p>

                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={(e) => {
                        e.preventDefault() // 🔥 prevents link click
                        setEditingId(p.id)
                        setTitle(p.title)
                        setLocation(p.location)
                        setPrice(String(p.price))
                        setImageFiles([])
                        setImagePreviews(p.images || [])
                      }}
                      className="flex-1 bg-blue-500 text-white py-2 rounded"
                    >
                      Edit
                    </button>

                    <button
                      onClick={(e) => {
                        e.preventDefault() // 🔥 prevents link click
                        deleteProperty(p.id)
                      }}
                      className="flex-1 bg-red-500 text-white py-2 rounded"
                    >
                      Delete
                    </button>
                  </div>
                </div>

              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  )
}