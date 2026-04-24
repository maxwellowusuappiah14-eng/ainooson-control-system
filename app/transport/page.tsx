'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../lib/supabase'
import BackButton from '../components/BackButton'

export default function TransportPage() {
  const handleLogout = async () => {
  await supabase.auth.signOut()
  window.location.href = '/login'
}
  const [cars, setCars] = useState<any[]>([])
  const [selectedCar, setSelectedCar] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [hireType, setHireType] = useState('rental')
  const [hires, setHires] = useState<any[]>([])
  const [selectedHire, setSelectedHire] = useState<any | null>(null)
  const [driverName, setDriverName] = useState('')
  const [plateNumber, setPlateNumber] = useState('')

  const [ghanaCardPreview, setGhanaCardPreview] = useState<string | null>(null)
  const [licensePreview, setLicensePreview] = useState<string | null>(null)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)

  const [ghanaCard, setGhanaCard] = useState<File | null>(null)
  const [license, setLicense] = useState<File | null>(null)
  const [photo, setPhoto] = useState<File | null>(null)
  const [carColor, setCarColor] = useState('')

  const [vehicleImages, setVehicleImages] = useState<any[]>([])
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const [carImages, setCarImages] = useState<{
    front?: File | null
    engine?: File | null
    interior?: File | null
    back?: File | null
  }>({})

  const [galleryIndexes, setGalleryIndexes] = useState<Record<string, number>>({})

  useEffect(() => {
    fetchCars()
    fetchHires()
    fetchVehicleImages()
  }, [])

  const fetchCars = async () => {
    const { data } = await supabase
      .from('transport_vehicles')
      .select('*')

    setCars(data || [])
  }

  const fetchVehicleImages = async () => {
    const { data } = await supabase
      .from('transport_vehicle_images')
      .select('*')

    setVehicleImages(data || [])
  }

  const fetchHires = async () => {
    const { data } = await supabase
      .from('hires')
      .select('*')
      .order('created_at', { ascending: false })

    setHires(data || [])
  }

  const uploadFile = async (file: File) => {
    const fileName = `${Date.now()}-${file.name}`

    const { error } = await supabase.storage
      .from('documents')
      .upload(fileName, file)

    if (error) {
  console.error('UPLOAD ERROR:', error)
  alert(error.message)
  return null
}

    return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/documents/${fileName}`
  }

  const handleSubmit = async () => {
    if (!customerName || !selectedCar) {
      alert('Fill required fields')
      return
    }

    const ghanaCardUrl = ghanaCard ? await uploadFile(ghanaCard) : null
    const licenseUrl = license ? await uploadFile(license) : null
    const photoUrl = photo ? await uploadFile(photo) : null

    const uploadedImages: any[] = []

    for (const type of ['front', 'engine', 'interior', 'back']) {
      const file = carImages[type as keyof typeof carImages]

      if (file) {
        const url = await uploadFile(file)

        if (url) {
          uploadedImages.push({
            vehicle_id: selectedCar,
            image_url: url,
            image_type: type,
          })
        }
      }
    }

    const { error } = await supabase.from('hires').insert([
      {
        customer_name: customerName,
        driver_name: driverName,
        phone,
        ghana_card_url: ghanaCardUrl,
        license_url: licenseUrl,
        customer_photo_url: photoUrl,
        car_id: selectedCar,
        hire_type: hireType,
      },
    ])

    if (error) {
  console.error('INSERT ERROR:', error)
  alert(error.message)
  return
}

    if (selectedCar) {
      await supabase
        .from('transport_vehicles')
        .update({
          color: carColor,
          plate_number: plateNumber,
        })
        .eq('id', selectedCar)

      if (uploadedImages.length > 0) {
        await supabase
          .from('transport_vehicle_images')
          .insert(uploadedImages)
      }
    }

    alert('Hire recorded ✅')

    setSelectedCar('')
    setCustomerName('')
    setDriverName('')
    setPhone('')
    setHireType('rental')
    setGhanaCard(null)
    setLicense(null)
    setPhoto(null)
    setCarImages({})
    setCarColor('')
    setPlateNumber('')
    setGhanaCardPreview(null)
    setLicensePreview(null)
    setPhotoPreview(null)

    fetchCars()
    fetchHires()
    fetchVehicleImages()
  }

  const getVehicleImages = (carId: string | number) => {
    return vehicleImages.filter((img) => img.vehicle_id == carId)
  }

  const nextImage = (carId: string | number, total: number) => {
    setGalleryIndexes((prev) => ({
      ...prev,
      [String(carId)]: ((prev[String(carId)] || 0) + 1) % total,
    }))
  }

  const prevImage = (carId: string | number, total: number) => {
    setGalleryIndexes((prev) => ({
      ...prev,
      [String(carId)]: ((prev[String(carId)] || 0) - 1 + total) % total,
    }))
  }

  const router = useRouter()

  return (
    <main className="p-6">
    <button
  onClick={() => router.back()}
  className="mb-4 text-sm text-blue-600 hover:underline"
>
  ← Back to Dashboard
</button>
      <div className="flex justify-between items-center mb-6">
  <h1 className="text-2xl font-bold">
    Transport Vehicles / Hiring
  </h1>

  <button
    onClick={handleLogout}
    className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
  >
    Logout
  </button>
</div>

      <div className="grid gap-3">
        <select
          value={selectedCar}
          onChange={(e) => setSelectedCar(e.target.value)}
          className="border p-3"
        >
          <option value="">Select Car</option>
          {cars.map((c) => (
            <option key={c.id} value={c.id}>
              {c.car_name} - {c.plate_number || 'No Plate'}
            </option>
          ))}
        </select>

        <input
          placeholder="Customer Name"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          className="border p-3"
        />

        <input
          placeholder="Driver Name"
          value={driverName}
          onChange={(e) => setDriverName(e.target.value)}
          className="border p-3"
        />

        <input
          placeholder="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="border p-3"
        />

        <select
          value={hireType}
          onChange={(e) => setHireType(e.target.value)}
          className="border p-3"
        >
          <option value="rental">Rental</option>
          <option value="work-pay">Work & Pay</option>
        </select>

        <div className="grid gap-4">
          <div className="border p-4 rounded-lg bg-white shadow-sm">
            <p className="font-semibold mb-2">Upload Ghana Card</p>

            <label className="block cursor-pointer bg-gray-100 hover:bg-gray-200 p-3 rounded text-center">
              Choose File
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    setGhanaCard(file)
                    setGhanaCardPreview(URL.createObjectURL(file))
                  }
                }}
              />
            </label>

            {ghanaCardPreview && (
              <img src={ghanaCardPreview} className="w-32 mt-3 rounded" />
            )}
          </div>

          <div className="border p-4 rounded-lg bg-white shadow-sm">
            <p className="font-semibold mb-2">Upload Driver’s License</p>

            <label className="block cursor-pointer bg-gray-100 hover:bg-gray-200 p-3 rounded text-center">
              Choose File
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    setLicense(file)
                    setLicensePreview(URL.createObjectURL(file))
                  }
                }}
              />
            </label>

            {licensePreview && (
              <img src={licensePreview} className="w-32 mt-3 rounded" />
            )}
          </div>

          <div className="border p-4 rounded-lg bg-white shadow-sm">
            <p className="font-semibold mb-2">Customer Photo</p>

            <label className="block cursor-pointer bg-gray-100 hover:bg-gray-200 p-3 rounded text-center">
              Take / Upload Photo
              <input
                type="file"
                accept="image/*"
                capture="user"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    setPhoto(file)
                    setPhotoPreview(URL.createObjectURL(file))
                  }
                }}
              />
            </label>

            {photoPreview && (
              <img src={photoPreview} className="w-32 mt-3 rounded" />
            )}
          </div>
        </div>

        <input
          placeholder="Car Color (e.g Black, White)"
          value={carColor}
          onChange={(e) => setCarColor(e.target.value)}
          className="border p-3"
        />

        <input
          placeholder="Number Plate (e.g GR-1234-22)"
          value={plateNumber}
          onChange={(e) => setPlateNumber(e.target.value)}
          className="border p-3"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border p-4 rounded-xl bg-white shadow-sm hover:shadow-md transition">
            <p className="font-semibold mb-2">Car Front / Full View</p>

            <label className="flex flex-col items-center justify-center gap-2 cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-black transition">
              <span className="text-sm text-gray-500">Click to upload image</span>

              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  setCarImages({
                    ...carImages,
                    front: e.target.files?.[0] || null,
                  })
                }
              />
            </label>

            {carImages.front && (
              <div className="mt-3 flex flex-col items-start gap-2">
                <p className="text-xs text-gray-500">{carImages.front.name}</p>

                <img
                  src={URL.createObjectURL(carImages.front)}
                  className="w-32 rounded-lg border"
                />

                <button
                  type="button"
                  onClick={() => setCarImages({ ...carImages, front: null })}
                  className="text-xs text-red-500 hover:text-red-700"
                >
                  ❌ Remove Image
                </button>
              </div>
            )}
          </div>

          <div className="border p-4 rounded-xl bg-white shadow-sm hover:shadow-md transition">
            <p className="font-semibold mb-2">Engine</p>

            <label className="flex flex-col items-center justify-center gap-2 cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-black transition">
              <span className="text-sm text-gray-500">Click to upload engine image</span>

              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  setCarImages({
                    ...carImages,
                    engine: e.target.files?.[0] || null,
                  })
                }
              />
            </label>

            {carImages.engine && (
              <div className="mt-3 flex flex-col items-start gap-2">
                <p className="text-xs text-gray-500">{carImages.engine.name}</p>

                <img
                  src={URL.createObjectURL(carImages.engine)}
                  className="w-32 rounded-lg border"
                />

                <button
                  type="button"
                  onClick={() => setCarImages({ ...carImages, engine: null })}
                  className="text-xs text-red-500 hover:text-red-700"
                >
                  ❌ Remove Image
                </button>
              </div>
            )}
          </div>

          <div className="border p-4 rounded-xl bg-white shadow-sm hover:shadow-md transition">
            <p className="font-semibold mb-2">Interior</p>

            <label className="flex flex-col items-center justify-center gap-2 cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-black transition">
              <span className="text-sm text-gray-500">Click to upload interior image</span>

              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  setCarImages({
                    ...carImages,
                    interior: e.target.files?.[0] || null,
                  })
                }
              />
            </label>

            {carImages.interior && (
              <div className="mt-3 flex flex-col items-start gap-2">
                <p className="text-xs text-gray-500">{carImages.interior.name}</p>

                <img
                  src={URL.createObjectURL(carImages.interior)}
                  className="w-32 rounded-lg border"
                />

                <button
                  type="button"
                  onClick={() => setCarImages({ ...carImages, interior: null })}
                  className="text-xs text-red-500 hover:text-red-700"
                >
                  ❌ Remove Image
                </button>
              </div>
            )}
          </div>

          <div className="border p-4 rounded-xl bg-white shadow-sm hover:shadow-md transition">
            <p className="font-semibold mb-2">Back View</p>

            <label className="flex flex-col items-center justify-center gap-2 cursor-pointer border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-black transition">
              <span className="text-sm text-gray-500">Click to upload back view image</span>

              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  setCarImages({
                    ...carImages,
                    back: e.target.files?.[0] || null,
                  })
                }
              />
            </label>

            {carImages.back && (
              <div className="mt-3 flex flex-col items-start gap-2">
                <p className="text-xs text-gray-500">{carImages.back.name}</p>

                <img
                  src={URL.createObjectURL(carImages.back)}
                  className="w-32 rounded-lg border"
                />

                <button
                  type="button"
                  onClick={() => setCarImages({ ...carImages, back: null })}
                  className="text-xs text-red-500 hover:text-red-700"
                >
                  ❌ Remove Image
                </button>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={handleSubmit}
          className="bg-black text-white p-3"
        >
          Save Hire
        </button>

        <h2 className="text-xl font-bold mt-8 mb-4">Hire Records</h2>

        {hires.map((h, index) => {
          const car = cars.find((c) => c.id == h.car_id)
          const isOpen = selectedHire?.id === h.id
          const carGallery = getVehicleImages(h.car_id)
          const currentIndex = galleryIndexes[String(h.car_id)] || 0
          const currentImage = carGallery[currentIndex]

          return (
            <div key={index} className="mb-2">
              <div
                onClick={() => setSelectedHire(isOpen ? null : h)}
                className="border p-3 cursor-pointer hover:bg-gray-100"
              >
                <strong>{h.customer_name}</strong>{' '}
                <span className="text-sm text-gray-500">
                  (Driver: {h.driver_name || 'N/A'})
                </span>{' '}
                —{' '}
                <div className="inline-block">
                  <p>
                    {car
                      ? `${car.car_name} (${car.plate_number || 'No Plate'}) - ${car.color || 'No color'}`
                      : 'Vehicle'}
                  </p>
                </div>
              </div>

              {isOpen && (
                <div className="ml-4 mt-2 border p-3 bg-gray-50">
                  <p><strong>Hire Type:</strong> {h.hire_type}</p>
                  <p><strong>Phone:</strong> {h.phone}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                    {h.ghana_card_url && (
                      <div>
                        <p className="text-sm font-semibold">Ghana Card</p>
                        <img src={h.ghana_card_url} className="w-full rounded" />
                      </div>
                    )}

                    {h.license_url && (
                      <div>
                        <p className="text-sm font-semibold">Driver License</p>
                        <img src={h.license_url} className="w-full rounded" />
                      </div>
                    )}

                    {h.customer_photo_url && (
                      <div>
                        <p className="text-sm font-semibold">Customer Photo</p>
                        <img src={h.customer_photo_url} className="w-full rounded" />
                      </div>
                    )}
                  </div>

                  <div className="mt-6">
                    <p className="font-semibold mb-2">Vehicle Images</p>

                    {carGallery.length === 0 ? (
                      <p className="text-sm text-gray-500">No vehicle images uploaded yet.</p>
                    ) : (
                      <div className="border rounded-lg bg-white p-4">
                        <div className="flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => prevImage(h.car_id, carGallery.length)}
                            className="px-3 py-2 border rounded bg-gray-100 hover:bg-gray-200"
                          >
                            ◀
                          </button>

                          <div className="flex-1 text-center">
                            <img
                              src={currentImage.image_url}
                              onClick={() => setSelectedImage(currentImage.image_url)}
                              className="mx-auto h-56 object-contain rounded cursor-pointer hover:scale-[1.02] transition"
                            />
                            <p className="text-sm mt-2 capitalize text-gray-600">
                              {currentImage.image_type}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => nextImage(h.car_id, carGallery.length)}
                            className="px-3 py-2 border rounded bg-gray-100 hover:bg-gray-200"
                          >
                            ▶
                          </button>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                          {carGallery.map((img, i) => (
                            <div key={i} className="text-center">
                              <img
                                src={img.image_url}
                                onClick={() =>
                                  setGalleryIndexes((prev) => ({
                                    ...prev,
                                    [String(h.car_id)]: i,
                                  }))
                                }
                                className={`w-full h-20 object-cover rounded cursor-pointer border ${
                                  i === currentIndex ? 'border-black' : 'border-gray-200'
                                }`}
                              />
                              <p className="text-xs mt-1 capitalize text-gray-500">
                                {img.image_type}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={() => setSelectedImage(null)}
        >
          <img
            src={selectedImage}
            className="max-w-[90%] max-h-[90%] rounded-lg"
          />
        </div>
      )}
    </main>
  )
}