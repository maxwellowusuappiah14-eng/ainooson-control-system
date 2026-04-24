'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import BackButton from '../components/BackButton'

export default function ProductsPage() {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [quantity, setQuantity] = useState('')
  const [price, setPrice] = useState('')
  const [products, setProducts] = useState<any[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) return console.log(error)
    setProducts(data || [])
  }

  const addProduct = async () => {

    if (!name || !category || !quantity || !price) {
    alert('Please fill all fields')
    return
  }
  
    const { error } = await supabase.from('products').insert([
      {
        name,
        category,
        quantity: Number(quantity),
        price: Number(price),
      },
    ])

    if (error) return alert('Error adding product')

    setName('')
    setCategory('')
    setQuantity('')
    setPrice('')
    fetchProducts()
  }

  const deleteProduct = async (id: number) => {
    await supabase.from('products').delete().eq('id', id)
    fetchProducts()
  }

  const updateProduct = async (id: number) => {
    await supabase
      .from('products')
      .update({
        name,
        category,
        quantity: Number(quantity),
        price: Number(price),
      })
      .eq('id', id)

    setEditingId(null)
    setName('')
    setCategory('')
    setQuantity('')
    setPrice('')
    fetchProducts()
  }

  return (
    <main className="p-6">
      <BackButton />
      <h1 className="text-2xl font-bold mb-4">Products</h1>

      <div className="grid gap-2 mb-4">
        <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="border p-2"/>
        <select
  value={category}
  onChange={(e) => setCategory(e.target.value)}
  className="border p-2"
>
  <option value="">Select Category</option>
  <option value="FOODS">FOODS</option>
  <option value="SOAPS">SOAPS</option>
  <option value="CLOTHINGS">CLOTHINGS</option>
  <option value="COMPUTERS/LAPTOPS">COMPUTERS/LAPTOPS</option>
  <option value="PHONES/LAPTOPS">PHONES/LAPTOPS</option>
</select>
        <input placeholder="Quantity" value={quantity} onChange={e => setQuantity(e.target.value)} className="border p-2"/>
        <input placeholder="Price" value={price} onChange={e => setPrice(e.target.value)} className="border p-2"/>

        <button
          onClick={() => editingId ? updateProduct(editingId) : addProduct()}
          className="bg-black text-white p-2"
        >
          {editingId ? 'Update' : 'Add Product'}
        </button>
      </div>

      {products.map((p) => (
        <div key={p.id} className="border p-3 mb-2 flex justify-between">
          <div>
            {p.name} ({p.category}) — {p.quantity} pcs — GHS {p.price}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                setEditingId(p.id)
                setName(p.name)
                setCategory(p.category)
                setQuantity(p.quantity)
                setPrice(p.price)
              }}
              className="bg-blue-500 text-white px-2"
            >
              Edit
            </button>

            <button
              onClick={() => deleteProduct(p.id)}
              className="bg-red-500 text-white px-2"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </main>
  )
}