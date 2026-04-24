'use client'

import { useRouter } from 'next/navigation'

export default function RealEstateLanding() {
  const router = useRouter()

  return (
    <main className="min-h-screen bg-white">

      {/* 🔥 NAVBAR */}
      <div className="flex justify-between items-center px-6 py-4 shadow">
        <h1 className="text-xl font-bold text-blue-700">
          Ainooson Real Estate
        </h1>

        <div className="flex gap-6 text-sm font-medium">
          <button onClick={() => window.scrollTo(0, 0)}>Home</button>
          <button onClick={() => document.getElementById('projects')?.scrollIntoView()}>
            Projects
          </button>
          <button onClick={() => document.getElementById('about')?.scrollIntoView()}>
            About
          </button>
          <button
            onClick={() => router.push('/real-estate/properties')}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            View Properties
          </button>
        </div>
      </div>

      {/* 🔥 HERO SECTION */}
      <div
        className="h-[80vh] flex items-center justify-center text-white text-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="bg-black/60 p-8 rounded-xl">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            Ghana’s Trusted Home Builder
          </h1>
          <p className="mb-6">
            Affordable apartments to high-end homes
          </p>

          <button
            onClick={() => router.push('/real-estate/properties')}
            className="bg-blue-600 px-6 py-3 rounded text-white font-semibold"
          >
            Browse Properties
          </button>
        </div>
      </div>

      {/* 🔥 PROJECTS SECTION */}
      <div id="projects" className="p-10">
        <h2 className="text-3xl font-bold text-center mb-10">
          Current Projects
        </h2>

        <div className="grid md:grid-cols-2 gap-8">
          
          {/* Project 1 */}
          <div className="shadow rounded-xl overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1568605114967-8130f3a36994"
              className="w-full h-64 object-cover"
            />

            <div className="p-4 text-center">
              <h3 className="font-bold text-lg">Luxury Estates</h3>
              <p className="text-gray-500 text-sm">
                Modern homes in prime locations
              </p>
            </div>
          </div>

          {/* Project 2 */}
          <div className="shadow rounded-xl overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1570129477492-45c003edd2be"
              className="w-full h-64 object-cover"
            />

            <div className="p-4 text-center">
              <h3 className="font-bold text-lg">Urban Apartments</h3>
              <p className="text-gray-500 text-sm">
                Affordable apartments for modern living
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* 🔥 ABOUT SECTION */}
      <div id="about" className="bg-gray-100 p-10 text-center">
        <h2 className="text-3xl font-bold mb-6">About Us</h2>

        <p className="max-w-2xl mx-auto text-gray-600">
          Ainooson Group of Companies is one of Ghana’s leading real estate
          developers. We focus on building modern, affordable, and high-quality
          homes for individuals and families.
        </p>

        <button className="mt-6 bg-blue-600 text-white px-6 py-3 rounded">
          Learn More
        </button>
      </div>

      {/* 🔥 ENQUIRY SECTION */}
      <div className="p-10 text-center">
        <h2 className="text-3xl font-bold mb-6">
          Make an Enquiry
        </h2>

        <p className="text-gray-600 mb-6">
          Interested in any property? Click below to get started.
        </p>

        <button
          onClick={() => router.push('/real-estate/properties')}
          className="bg-black text-white px-6 py-3 rounded"
        >
          Go to Properties
        </button>
      </div>

    </main>
  )
}