'use client'
import { useState } from 'react'

export default function PropertySlider({ images }: { images: string[] }) {
  const [currentIndex, setCurrentIndex] = useState(0)

  const next = () => {
    setCurrentIndex((prev) =>
      prev === images.length - 1 ? 0 : prev + 1
    )
  }

  const prev = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? images.length - 1 : prev - 1
    )
  }

  return (
    <div>
      <div className="relative">
        <img
          src={images[currentIndex]}
          className="w-full h-48 object-cover"
        />

        {images.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white px-2 py-1 rounded"
            >
              ‹
            </button>

            <button
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white px-2 py-1 rounded"
            >
              ›
            </button>
          </>
        )}
      </div>

      <div className="flex gap-2 p-2 overflow-x-auto">
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            onClick={() => setCurrentIndex(i)}
            className="w-12 h-12 object-cover rounded cursor-pointer"
          />
        ))}
      </div>
    </div>
  )
}