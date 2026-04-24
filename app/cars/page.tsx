'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import BackButton from '@/components/BackButton'

type Car = {
  id: number
  name: string
  brand: string
  model: string
  year: number
  price: number
  condition: string
  transmission: string
  fuel: string
  status: string
  color: string
  availability: string
  front_image: string | null
  interior_images: string[]
  engine_image: string | null
  back_image: string | null
}

export default function CarsPage() {
  const [cars, setCars] = useState<Car[]>([])
  const [selectedCar, setSelectedCar] = useState<Car | null>(null)

  const [search, setSearch] = useState('')
  const [filterBrand, setFilterBrand] = useState('')
  const [filterYear, setFilterYear] = useState('')

  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [year, setYear] = useState('')
  const [price, setPrice] = useState('')
  const [condition, setCondition] = useState('')
  const [transmission, setTransmission] = useState('')
  const [fuel, setFuel] = useState('')
  const [status, setStatus] = useState('')
  const [color, setColor] = useState('')
  const [availability, setAvailability] = useState('Available')

  const [frontImage, setFrontImage] = useState<File | null>(null)
  const [interiorImages, setInteriorImages] = useState<File[]>([])
  const [engineImage, setEngineImage] = useState<File | null>(null)
  const [backImage, setBackImage] = useState<File | null>(null)

  const [frontPreview, setFrontPreview] = useState<string | null>(null)
  const [interiorPreviews, setInteriorPreviews] = useState<string[]>([])
  const [enginePreview, setEnginePreview] = useState<string | null>(null)
  const [backPreview, setBackPreview] = useState<string | null>(null)

  const [galleryIndexes, setGalleryIndexes] = useState<Record<number, number>>({})

  useEffect(() => {
    fetchCars()
  }, [])

  const fetchCars = async () => {
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .order('id', { ascending: false })

    if (error) {
      alert(error.message)
      return
    }

    setCars((data as Car[]) || [])
  }

  const uploadImage = async (file: File | null) => {
    if (!file) return null

    const fileName = `${Date.now()}-${file.name}`

    const { error } = await supabase.storage
      .from('cars')
      .upload(fileName, file)

    if (error) {
      alert(error.message)
      return null
    }

    return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/cars/${fileName}`
  }

  const resetForm = () => {
    setSelectedCar(null)

    setName('')
    setBrand('')
    setModel('')
    setYear('')
    setPrice('')
    setCondition('')
    setTransmission('')
    setFuel('')
    setStatus('')
    setColor('')
    setAvailability('Available')

    setFrontImage(null)
    setInteriorImages([])
    setEngineImage(null)
    setBackImage(null)

    setFrontPreview(null)
    setInteriorPreviews([])
    setEnginePreview(null)
    setBackPreview(null)
  }

  const handleEdit = (car: Car) => {
    setSelectedCar(car)

    setName(car.name || '')
    setBrand(car.brand || '')
    setModel(car.model || '')
    setYear(String(car.year ?? ''))
    setPrice(String(car.price ?? ''))
    setCondition(car.condition || '')
    setTransmission(car.transmission || '')
    setFuel(car.fuel || '')
    setStatus(car.status || '')
    setColor(car.color || '')
    setAvailability(car.availability || 'Available')

    setFrontPreview(car.front_image || null)
    setInteriorPreviews(car.interior_images || [])
    setEnginePreview(car.engine_image || null)
    setBackPreview(car.back_image || null)

    setFrontImage(null)
    setInteriorImages([])
    setEngineImage(null)
    setBackImage(null)
  }

  const handleSave = async () => {
    if (!name || !brand || !price) {
      alert('Please fill Car Name, Brand and Price')
      return
    }

    const frontImageUrl = frontImage
      ? await uploadImage(frontImage)
      : selectedCar?.front_image || null

    let interiorImageUrls: string[] = selectedCar?.interior_images || []

if (interiorImages.length > 0) {
  const uploads = await Promise.all(
    interiorImages.map((file) => uploadImage(file))
  )

  interiorImageUrls = uploads.filter((url): url is string => !!url)
}

    const engineImageUrl = engineImage
      ? await uploadImage(engineImage)
      : selectedCar?.engine_image || null

    const backImageUrl = backImage
      ? await uploadImage(backImage)
      : selectedCar?.back_image || null

    const payload = {
      name,
      brand,
      model,
      year: Number(year),
      price: Number(price),
      condition,
      transmission,
      fuel,
      status,
      color,
      availability,
      front_image: frontImageUrl,
      interior_images: interiorImageUrls,
      engine_image: engineImageUrl,
      back_image: backImageUrl,
    }

    if (selectedCar) {
      const { error } = await supabase
        .from('cars')
        .update(payload)
        .eq('id', selectedCar.id)

      if (error) {
        alert(error.message)
        return
      }

      alert('Car updated ✅')
    } else {
      const { error } = await supabase
        .from('cars')
        .insert([payload])

      if (error) {
        alert(error.message)
        return
      }

      alert('Car added ✅')
    }

    resetForm()
    fetchCars()
  }

  const deleteCar = async (id: number) => {
    const { error } = await supabase
      .from('cars')
      .delete()
      .eq('id', id)

    if (error) {
      alert(error.message)
      return
    }

    alert('Car deleted ✅')
    fetchCars()
  }

  const nextImage = (carId: number, total: number) => {
    setGalleryIndexes((prev) => ({
      ...prev,
      [carId]: ((prev[carId] || 0) + 1) % total,
    }))
  }

  const prevImage = (carId: number, total: number) => {
    setGalleryIndexes((prev) => ({
      ...prev,
      [carId]: ((prev[carId] || 0) - 1 + total) % total,
    }))
  }

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <BackButton />

      <h1 className="text-3xl font-bold mb-6">Car Import / Sales</h1>

      <div className="bg-white p-6 rounded-2xl shadow mb-8">
        <h2 className="text-xl font-semibold mb-4">
          {selectedCar ? 'Edit Car' : 'Add New Car'}
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          <input
            type="text"
            placeholder="Car Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border p-3 rounded"
          />

          <input
            type="text"
            placeholder="Brand"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="border p-3 rounded"
          />

          <input
            type="text"
            placeholder="Model (e.g Corolla, C300)"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="border p-3 rounded"
          />

          <input
            type="number"
            placeholder="Year (e.g 2020)"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="border p-3 rounded"
          />

          <input
            type="number"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="border p-3 rounded"
          />

          <input
            type="text"
            placeholder="Car Color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="border p-3 rounded"
          />

          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="border p-3 rounded"
          >
            <option value="">Select Condition</option>
            <option value="Brand New">Brand New</option>
            <option value="Foreign Used">Foreign Used</option>
            <option value="Local Used">Local Used</option>
          </select>

          <select
            value={transmission}
            onChange={(e) => setTransmission(e.target.value)}
            className="border p-3 rounded"
          >
            <option value="">Select Transmission</option>
            <option value="Automatic">Automatic</option>
            <option value="Manual">Manual</option>
            <option value="Semi Automatic">Semi Automatic</option>
          </select>

          <select
            value={fuel}
            onChange={(e) => setFuel(e.target.value)}
            className="border p-3 rounded"
          >
            <option value="">Select Fuel</option>
            <option value="Diesel">Diesel</option>
            <option value="Petrol">Petrol</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="border p-3 rounded"
          >
            <option value="">Select Status</option>
            <option value="Imported">Imported</option>
            <option value="Local">Local</option>
          </select>

          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="border p-3 rounded"
          >
            <option value="Available">Available</option>
            <option value="Sold">Sold</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div className="border p-4 rounded-xl bg-white shadow-sm hover:shadow-md transition">
            <p className="font-semibold mb-2">Front Image</p>

            <label className="flex flex-col items-center justify-center gap-2 cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-black transition">
              <span className="text-sm text-gray-500">Click to upload front image</span>

              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null
                  setFrontImage(file)
                  setFrontPreview(file ? URL.createObjectURL(file) : null)
                }}
              />
            </label>

            {frontPreview && (
              <div className="mt-3">
                <img src={frontPreview} alt="Front preview" className="w-32 rounded-lg border" />
                <button
                  type="button"
                  onClick={() => {
                    setFrontImage(null)
                    setFrontPreview(null)
                  }}
                  className="text-xs text-red-500 mt-2"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <div className="border p-4 rounded-xl bg-white shadow-sm hover:shadow-md transition">
            <p className="font-semibold mb-2">Interior Image</p>

            <label className="flex flex-col items-center justify-center gap-2 cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-black transition">
              <span className="text-sm text-gray-500">Upload interior image</span>

              <input
  type="file"
  accept="image/*"
  multiple
  className="hidden"
  onChange={(e) => {
    const files = Array.from(e.target.files || [])
    setInteriorImages(files)

    const previews = files.map((file) => URL.createObjectURL(file))
    setInteriorPreviews(previews)
  }}
/>
            </label>

            {interiorPreviews.length > 0 && (
  <div className="flex gap-2 mt-3 flex-wrap">
    {interiorPreviews.map((img, i) => (
      <img
        key={i}
        src={img}
        alt="Interior preview"
        className="w-20 h-20 object-cover rounded border"
      />
    ))}
  </div>
)}
          </div>

          <div className="border p-4 rounded-xl bg-white shadow-sm hover:shadow-md transition">
            <p className="font-semibold mb-2">Engine Image</p>

            <label className="flex flex-col items-center justify-center gap-2 cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-black transition">
              <span className="text-sm text-gray-500">Upload engine image</span>

              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null
                  setEngineImage(file)
                  setEnginePreview(file ? URL.createObjectURL(file) : null)
                }}
              />
            </label>

            {enginePreview && (
              <div className="mt-3">
                <img src={enginePreview} alt="Engine preview" className="w-32 rounded-lg border" />
                <button
                  type="button"
                  onClick={() => {
                    setEngineImage(null)
                    setEnginePreview(null)
                  }}
                  className="text-xs text-red-500 mt-2"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          <div className="border p-4 rounded-xl bg-white shadow-sm hover:shadow-md transition">
            <p className="font-semibold mb-2">Back Image</p>

            <label className="flex flex-col items-center justify-center gap-2 cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-black transition">
              <span className="text-sm text-gray-500">Upload back image</span>

              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null
                  setBackImage(file)
                  setBackPreview(file ? URL.createObjectURL(file) : null)
                }}
              />
            </label>

            {backPreview && (
              <div className="mt-3">
                <img src={backPreview} alt="Back preview" className="w-32 rounded-lg border" />
                <button
                  type="button"
                  onClick={() => {
                    setBackImage(null)
                    setBackPreview(null)
                  }}
                  className="text-xs text-red-500 mt-2"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={handleSave}
            className="bg-black text-white p-3 rounded hover:bg-gray-800 flex-1"
          >
            {selectedCar ? 'Update Car' : 'Add Car'}
          </button>

          {selectedCar && (
            <button
              onClick={resetForm}
              className="bg-gray-300 text-black p-3 rounded hover:bg-gray-400"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow mb-6 flex flex-col md:flex-row gap-4">
        <input
          type="text"
          placeholder="Search car..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border p-2 rounded flex-1"
        />

        <input
          type="text"
          placeholder="Filter by brand"
          value={filterBrand}
          onChange={(e) => setFilterBrand(e.target.value)}
          className="border p-2 rounded"
        />

        <input
          type="number"
          placeholder="Filter by year"
          value={filterYear}
          onChange={(e) => setFilterYear(e.target.value)}
          className="border p-2 rounded"
        />
      </div>

      <h2 className="text-2xl font-bold mb-4">Available Cars</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cars
          .filter((car) => {
            const matchesSearch =
              car.name.toLowerCase().includes(search.toLowerCase()) ||
              car.brand.toLowerCase().includes(search.toLowerCase()) ||
              car.model.toLowerCase().includes(search.toLowerCase())

            const matchesBrand = filterBrand
              ? car.brand.toLowerCase().includes(filterBrand.toLowerCase())
              : true

            const matchesYear = filterYear
              ? String(car.year) === filterYear
              : true

            return matchesSearch && matchesBrand && matchesYear
          })
          .map((car) => {
            const images: string[] = [
              car.front_image,
              ...(car.interior_images || []),
              car.engine_image,
              car.back_image,
            ].filter((img): img is string => typeof img === 'string' && img.length > 0)

            const currentIndex = galleryIndexes[car.id] || 0
            const currentImage = images[currentIndex] || ''

            return (
              <div
                key={car.id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition relative"
              >
                {car.availability === 'Sold' && (
                  <div className="absolute top-2 left-2 bg-red-600 text-white text-xs px-3 py-1 rounded-full z-10">
                    SOLD
                  </div>
                )}

                {images.length > 0 && (
                  <div className="relative">
                    <img
                      src={currentImage}
                      alt={car.name}
                      className="w-full h-48 object-cover"
                    />

                    <div className="absolute bottom-2 right-2 bg-black text-white px-3 py-1 rounded-lg text-sm font-semibold">
                      GHS {Number(car.price).toLocaleString('en-GH')}
                    </div>

                    {images.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => prevImage(car.id, images.length)}
                          className="absolute left-2 top-1/2 -translate-y-1/2 bg-white px-2 py-1 rounded shadow"
                        >
                          ◀️
                        </button>

                        <button
                          type="button"
                          onClick={() => nextImage(car.id, images.length)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 bg-white px-2 py-1 rounded shadow"
                        >
                          ▶️
                        </button>
                      </>
                    )}
                  </div>
                )}

                <div className="p-4">
                  {images.length > 1 && (
                    <div className="grid grid-cols-4 gap-2 mb-3">
                      {images.map((img, index) => (
                        <img
                          key={index}
                          src={img}
                          alt={`Thumbnail ${index + 1}`}
                          onClick={() =>
                            setGalleryIndexes((prev) => ({
                              ...prev,
                              [car.id]: index,
                            }))
                          }
                          className={`h-16 w-full object-cover rounded cursor-pointer border ${
                            currentIndex === index ? 'border-black' : 'border-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <h3 className="text-lg font-bold">{car.name}</h3>

                  <p className="text-gray-500 text-sm">
                    {car.brand} • {car.model} • {car.year}
                  </p>

                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {car.condition || 'N/A'}
                    </span>

                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {car.transmission || 'N/A'}
                    </span>

                    <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                      {car.fuel || 'N/A'}
                    </span>

                    <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                      {car.status || 'N/A'}
                    </span>
                  </div>

                  <p className="text-sm text-gray-500 mt-2">
                    Color: {car.color || 'N/A'}
                  </p>

                  <p
                    className={`mt-2 font-bold ${
                      car.availability === 'Sold' ? 'text-red-500' : 'text-green-600'
                    }`}
                  >
                    {car.availability || 'Available'}
                  </p>

                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => handleEdit(car)}
                      className="flex-1 bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => deleteCar(car.id)}
                      className="flex-1 bg-red-500 text-white py-2 rounded hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
      </div>
    </main>
  )
}