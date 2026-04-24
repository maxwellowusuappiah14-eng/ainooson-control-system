'use client'

import { useEffect, useMemo, useState } from 'react'
import jsPDF from 'jspdf'
import { supabase } from '../../lib/supabase'
import BackButton from '../components/BackButton'

type Product = {
  id: number
  name: string
  price: number
  quantity: number
  category?: string
}

type Invoice = {
  id: number
  invoice_number: string
  customer_name: string
  product_id: number | null
  product_name: string
  quantity: number
  price: number
  total: number
  created_at: string
}

export default function InvoicePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])

  const [invoiceNumber, setInvoiceNumber] = useState('INV-001')
  const [customer, setCustomer] = useState('')
  const [selectedProductId, setSelectedProductId] = useState('')
  const [productName, setProductName] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [price, setPrice] = useState('0')
  const [loading, setLoading] = useState(false)
  const [cart, setCart] = useState<any[]>([])
  const [discount, setDiscount] = useState(0)
const [vat, setVat] = useState(0) // percentage
const [customers, setCustomers] = useState<any[]>([])

  const [date, setDate] = useState('')

  const selectedProduct = useMemo(
    () => products.find((p) => String(p.id) === selectedProductId),
    [products, selectedProductId]
  )

  const subtotal = cart.reduce((sum, item) => sum + item.total, 0)
const discountAmount = (discount / 100) * subtotal
const vatAmount = (vat / 100) * (subtotal - discountAmount)
const total = subtotal - discountAmount + vatAmount

  useEffect(() => {
    fetchProducts()
    fetchInvoices()
    generateNextInvoiceNumber()
    setDate(new Date().toLocaleDateString('en-GB'))
  }, [])

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('id, name, price, quantity, category')
      .order('created_at', { ascending: false })

    if (error) {
      console.log('PRODUCT FETCH ERROR:', error)
      return
    }

    setProducts((data as Product[]) || [])
  }

  const fetchInvoices = async () => {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.log('INVOICE FETCH ERROR:', error)
      return
    }

    setInvoices((data as Invoice[]) || [])
  }

  const generateNextInvoiceNumber = async () => {
    const { data, error } = await supabase
      .from('invoices')
      .select('invoice_number')
      .order('id', { ascending: false })
      .limit(1)

    if (error) {
      console.log('INVOICE NUMBER ERROR:', error)
      setInvoiceNumber('INV-001')
      return
    }

    if (!data || data.length === 0) {
      setInvoiceNumber('INV-001')
      return
    }

    const lastInvoice = data[0].invoice_number
    const lastNumber = Number(lastInvoice.replace('INV-', '')) || 0
    const nextNumber = String(lastNumber + 1).padStart(3, '0')
    setInvoiceNumber(`INV-${nextNumber}`)
  }

  const handleProductChange = (value: string) => {
    setSelectedProductId(value)

    const product = products.find((p) => String(p.id) === value)
    if (!product) {
      setProductName('')
      setPrice('0')
      return
    }

    setProductName(product.name)
    setPrice(String(product.price))
  }

  const resetForm = () => {
    setCustomer('')
    setSelectedProductId('')
    setProductName('')
    setQuantity('1')
    setPrice('0')
  }

  const saveInvoice = async () => {
    if (!customer || cart.length === 0) {
      alert('Add items to cart first')
      return
    }

    setLoading(true)

    const currentInvoiceNumber = invoiceNumber

    const itemsToInsert = cart.map((item) => ({
      invoice_number: currentInvoiceNumber,
      customer_name: customer,
      product_id: item.id,
      product_name: item.name,
      quantity: item.quantity,
      price: item.price,
      total: item.total,
    }))

    const { error: invoiceError } = await supabase
      .from('invoices')
      .insert(itemsToInsert)

    if (invoiceError) {
  setLoading(false)
  console.error('FULL ERROR:', invoiceError)
  alert(invoiceError.message)
  return
}

    for (const item of cart) {
      const product = products.find((p) => p.id === item.id)

      if (!product) continue

      const { error: stockError } = await supabase
        .from('products')
        .update({ quantity: product.quantity - item.quantity })
        .eq('id', item.id)

      if (stockError) {
        setLoading(false)
        console.log('STOCK UPDATE ERROR:', stockError)
        alert('Invoice saved, but stock update failed')
        await fetchInvoices()
        await fetchProducts()
        await generateNextInvoiceNumber()
        resetForm()
        setCart([])
        return
      }
    }

    setLoading(false)
    alert('Invoice saved successfully ✅')

    await fetchInvoices()
    await fetchProducts()
    await generateNextInvoiceNumber()
    resetForm()
    setCart([])
  }

  const printInvoice = () => {
    const win = window.open('', '', 'width=900,height=700')
    if (!win) return

    const rows = cart
      .map(
        (item) => `
          <tr>
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>GHS ${item.price}</td>
            <td>GHS ${item.total}</td>
          </tr>
        `
      )
      .join('')

    win.document.write(`
      <html>
        <head>
          <title>${invoiceNumber}</title>
          <style>
            body {
              font-family: Arial;
              padding: 40px;
            }
            .header {
              display: flex;
              align-items: center;
              gap: 16px;
            }
            .header img {
              width: 80px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
            }
            th, td {
              border: 1px solid #ddd;
              padding: 10px;
              text-align: center;
            }
            th {
              background: #f3f4f6;
            }
            .total {
              text-align: right;
              margin-top: 20px;
              font-size: 20px;
              font-weight: bold;
            }
          </style>
        </head>

        <body>
          <div class="header">
            <img src="/logo.jpeg"/>
            <div>
              <h2>Ainooson Group of Companies</h2>
              <p>Invoice</p>
            </div>
          </div>

          <p><b>Invoice:</b> ${invoiceNumber}</p>
          <p><b>Date:</b> ${date}</p>
          <p><b>Customer:</b> ${customer}</p>

          <table>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
            ${rows}
          </table>

          <div class="total">Total: GHS ${total}</div>
        </body>
      </html>
    `)

    win.document.close()
    win.print()
  }

  const downloadPDF = () => {
    const doc = new jsPDF()

    const img = new Image()
    img.src = '/logo.jpeg'

    img.onload = () => {
      doc.addImage(img, 'JPEG', 15, 10, 30, 15)

      doc.setFontSize(16)
      doc.text('Ainooson Group of Companies', 50, 20)

      doc.setFontSize(12)
      doc.text(`Invoice: ${invoiceNumber}`, 20, 40)
      doc.text(`Date: ${date}`, 20, 50)
      doc.text(`Customer: ${customer}`, 20, 60)

      doc.line(20, 70, 190, 70)
      doc.text('Item', 20, 80)
      doc.text('Qty', 80, 80)
      doc.text('Price', 110, 80)
      doc.text('Total', 150, 80)

      let y = 90

cart.forEach((item) => {
  doc.text(item.name, 20, y)
  doc.text(String(item.quantity), 80, y)
  doc.text(`GHS ${item.price}`, 110, y)
  doc.text(`GHS ${item.total}`, 150, y)
  y += 10
})

doc.line(20, y, 190, y)
y += 10

doc.text(`Subtotal: GHS ${subtotal}`, 140, y)
y += 10
doc.text(`Discount: - GHS ${discountAmount}`, 140, y)
y += 10
doc.text(`VAT: + GHS ${vatAmount}`, 140, y)
y += 10
doc.setFontSize(14)
doc.text(`Total: GHS ${total}`, 140, y)
    }
  }

  const emailInvoice = async () => {
    if (!customer || cart.length === 0) {
      alert('Please complete the invoice first')
      return
    }

    const res = await fetch('/api/send-report', {
      method: 'POST',
      body: JSON.stringify(
        cart.map((item) => ({
          name: `${invoiceNumber} - ${item.name} x ${item.quantity}`,
          amount: item.total,
        }))
      ),
    })

    if (res.ok) {
      alert('Invoice sent ✅')
    } else {
      alert('Failed to send invoice ❌')
    }
  }

  const addToCart = () => {
    if (!selectedProduct || Number(quantity) <= 0) {
      alert('Select product and quantity')
      return
    }

    if (selectedProduct.quantity < Number(quantity)) {
      alert('Not enough stock')
      return
    }

    const newItem = {
      id: selectedProduct.id,
      name: selectedProduct.name,
      price: Number(price),
      quantity: Number(quantity),
      total: Number(price) * Number(quantity),
    }

    setCart([...cart, newItem])

    setSelectedProductId('')
    setProductName('')
    setQuantity('1')
    setPrice('0')
  }

  const removeFromCart = (index: number) => {
    const updated = cart.filter((_, i) => i !== index)
    setCart(updated)
  }

  const fetchCustomers = async () => {
  const { data } = await supabase.from('customers').select('*')
  setCustomers(data || [])
}

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-100 p-8">
      <BackButton />
      <h1 className="text-3xl font-bold mb-6">Invoice System</h1>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow space-y-4">
          <div className="bg-gray-100 p-4 rounded-xl">
            <p className="text-sm text-gray-500">Invoice Number</p>
            <p className="text-xl font-bold text-indigo-600">{invoiceNumber}</p>
          </div>

          <input
  list="customers"
  placeholder="Customer Name"
  value={customer}
  onChange={(e) => setCustomer(e.target.value)}
  className="border p-3 rounded w-full"
/>

<datalist id="customers">
  {customers.map((c) => (
    <option key={c.id} value={c.name} />
  ))}
</datalist>

          <select
            value={selectedProductId}
            onChange={(e) => handleProductChange(e.target.value)}
            className="border p-3 rounded w-full"
          >
            <option value="">Select Product</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
  {p.name} ({p.quantity} left {p.quantity < 5 ? '⚠️ LOW STOCK' : ''})
</option>
            ))}
          </select>

          <input
            placeholder="Quantity"
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="border p-3 rounded w-full"
          />

          <input
            placeholder="Price"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="border p-3 rounded w-full"
          />

          <input
  placeholder="Discount (%)"
  type="number"
  value={discount}
  onChange={(e) => setDiscount(Number(e.target.value))}
  className="border p-3 rounded w-full"
/>

<input
  placeholder="VAT (%)"
  type="number"
  value={vat}
  onChange={(e) => setVat(Number(e.target.value))}
  className="border p-3 rounded w-full"
/>

          <div className="bg-white border rounded-xl p-6 shadow">
            <div className="flex items-center gap-4 mb-4">
              <img src="/logo.jpeg" className="w-16 h-auto" />
              <div>
                <h2 className="text-xl font-bold">Ainooson Group of Companies</h2>
                <p className="text-gray-500 text-sm">Invoice</p>
              </div>
            </div>

            <div className="flex justify-between text-sm mb-4">
              <p><strong>Invoice:</strong> {invoiceNumber}</p>
              <p><strong>Date:</strong> {date}</p>
            </div>

            <p className="mb-4"><strong>Customer:</strong> {customer || '-'}</p>

            <table className="w-full border text-sm mb-4">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 text-left">Item</th>
                  <th className="p-2">Qty</th>
                  <th className="p-2">Price</th>
                  <th className="p-2">Total</th>
                  <th className="p-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {cart.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center p-3">
                      No items added
                    </td>
                  </tr>
                ) : (
                  cart.map((item, index) => (
                    <tr key={index}>
                      <td className="p-2">{item.name}</td>
                      <td className="p-2 text-center">{item.quantity}</td>
                      <td className="p-2 text-center">GHS {item.price}</td>
                      <td className="p-2 text-center">GHS {item.total}</td>
                      <td className="p-2 text-center">
                        <button
                          onClick={() => removeFromCart(index)}
                          className="text-red-500"
                        >
                          ❌
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            <div className="text-right space-y-1">
  <p>Subtotal: GHS {subtotal}</p>
  <p>Discount: - GHS {discountAmount}</p>
  <p>VAT: + GHS {vatAmount}</p>
  <p className="text-lg font-bold">Total: GHS {total}</p>
</div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={saveInvoice}
              disabled={loading}
              className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
              {loading ? 'Saving...' : 'Save Invoice'}
            </button>

            <button
              onClick={printInvoice}
              className="bg-black text-white px-4 py-2 rounded"
            >
              Print
            </button>

            <button
              onClick={downloadPDF}
              className="bg-blue-600 text-white px-4 py-2 rounded"
            >
              Download PDF
            </button>

            <button
              onClick={emailInvoice}
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              Email Invoice
            </button>

            <button
              onClick={addToCart}
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              ➕ Add Item
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow">
          <h2 className="text-2xl font-bold mb-4">Customer Invoice History</h2>

          {invoices.length === 0 ? (
            <p>No invoices yet</p>
          ) : (
            <div className="space-y-3">
              {invoices.map((invoice) => (
                <div
                  key={invoice.id}
                  className="border rounded-xl p-4"
                >
                  <p className="font-bold text-indigo-600">{invoice.invoice_number}</p>
                  <p><strong>Customer:</strong> {invoice.customer_name}</p>
                  <p><strong>Product:</strong> {invoice.product_name}</p>
                  <p><strong>Quantity:</strong> {invoice.quantity}</p>
                  <p><strong>Price:</strong> GHS {invoice.price}</p>
                  <p><strong>Total:</strong> GHS {invoice.total}</p>
                  <p className="text-sm text-gray-500">
                    {typeof window !== 'undefined'
                      ? new Date(invoice.created_at).toLocaleString('en-GB')
                      : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}