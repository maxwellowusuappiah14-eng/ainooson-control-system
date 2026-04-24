'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import { useRouter } from 'next/navigation'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'

export default function Dashboard() {
  const [chartData, setChartData] = useState<any[]>([])
  const [productData, setProductData] = useState<any[]>([])
  const [categoryData, setCategoryData] = useState<any[]>([])
  const [filter, setFilter] = useState('all')
  const [loadingUser, setLoadingUser] = useState(true)

  const [stats, setStats] = useState({
    properties: 0,
    cars: 0,
    transport: 0,
    products: 0,
    sales: 0,
    revenue: 0,
  })

  const exportToExcel = () => {
    const salesSheet = XLSX.utils.json_to_sheet(chartData)
    const productsSheet = XLSX.utils.json_to_sheet(productData)
    const categorySheet = XLSX.utils.json_to_sheet(categoryData)

    const workbook = XLSX.utils.book_new()

    XLSX.utils.book_append_sheet(workbook, salesSheet, 'Sales')
    XLSX.utils.book_append_sheet(workbook, productsSheet, 'Products')
    XLSX.utils.book_append_sheet(workbook, categorySheet, 'Categories')

    XLSX.writeFile(workbook, 'ainooson-report.xlsx')
  }

  const exportToPDF = () => {
    const doc = new jsPDF()

    const img = new Image()
    img.src = '/logo.jpeg'

    img.onload = () => {
      doc.addImage(img, 'JPEG', 20, 10, 40, 20)

      doc.text('Ainooson Control System', 70, 20)
      doc.text('Sales Report', 20, 40)

      chartData.forEach((item, index) => {
        doc.text(`${item.name}: GHS ${item.amount}`, 20, 50 + index * 10)
      })

      doc.save('sales-report.pdf')
    }
  }

  const sendReport = async () => {
    const res = await fetch('/api/send-report', {
      method: 'POST',
      body: JSON.stringify(chartData),
    })

    if (res.ok) {
      alert('Email sent successfully 📧')
    } else {
      alert('Failed to send email ❌')
    }
  }

  useEffect(() => {
    fetchStats()
  }, [filter])

  useEffect(() => {
  const checkUser = async () => {
    const { data } = await supabase.auth.getUser()

    if (!data.user) {
      router.push('/login')
    } else {
      setLoadingUser(false)
    }
  }

  checkUser()
}, [])

  const fetchStats = async () => {
    const { count: properties } = await supabase
      .from('properties')
      .select('*', { count: 'exact', head: true })

    const { count: cars } = await supabase
      .from('cars')
      .select('*', { count: 'exact', head: true })

    const { count: transport } = await supabase
      .from('transport_vehicles')
      .select('*', { count: 'exact', head: true })

    const { count: products } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })

    const { data: salesData } = await supabase
      .from('sales')
      .select('amount, created_at')

    const { data: invoiceData } = await supabase
      .from('invoices')
      .select('invoice_number, total, created_at')

    const now = new Date()

    // ✅ Group invoice rows by invoice number so multi-item invoices do not double-count
    const groupedInvoices: Record<string, { amount: number; created_at: string }> = {}

    ;(invoiceData || []).forEach((i: any) => {
      if (!groupedInvoices[i.invoice_number]) {
        groupedInvoices[i.invoice_number] = {
          amount: 0,
          created_at: i.created_at,
        }
      }

      groupedInvoices[i.invoice_number].amount += Number(i.total)
    })

    const invoiceTotals = Object.values(groupedInvoices)

    // ✅ Merge normal sales + grouped invoices
    const combinedData = [
      ...(salesData || []).map((s: any) => ({
        amount: Number(s.amount),
        created_at: s.created_at,
      })),
      ...invoiceTotals,
    ]

    const filteredSales = combinedData.filter((sale: any) => {
      const saleDate = new Date(sale.created_at)

      if (filter === 'today') {
        return saleDate.toDateString() === now.toDateString()
      }

      if (filter === 'week') {
        const oneWeekAgo = new Date()
        oneWeekAgo.setDate(now.getDate() - 7)
        return saleDate >= oneWeekAgo
      }

      if (filter === 'month') {
        return (
          saleDate.getMonth() === now.getMonth() &&
          saleDate.getFullYear() === now.getFullYear()
        )
      }

      return true
    })

    const totalRevenue = filteredSales.reduce(
      (sum: number, item: any) => sum + Number(item.amount),
      0
    )

    setStats({
      properties: properties || 0,
      cars: cars || 0,
      transport: transport || 0,
      products: products || 0,
      sales: filteredSales.length,
      revenue: totalRevenue,
    })

    const formattedData = filteredSales.map((item: any) => ({
      name: new Date(item.created_at).toLocaleDateString(),
      amount: Number(item.amount),
    }))

    setChartData(formattedData)

    const { data: productsData } = await supabase
      .from('products')
      .select('category, quantity')

    const grouped: any = {}

    productsData?.forEach((item: any) => {
      if (!grouped[item.category]) {
        grouped[item.category] = {
          name: item.category,
          quantity: 0,
          value: 0,
        }
      }

      grouped[item.category].quantity += Number(item.quantity)
      grouped[item.category].value += Number(item.quantity)
    })

    const finalData = Object.values(grouped)

    setProductData(finalData)
    setCategoryData(finalData)
  }

  const router = useRouter()

  if (loadingUser) {
  return <p className="p-6">Loading dashboard...</p>
}

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100 p-6">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6">
        Ainooson Control Dashboard
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        <Card title="Properties / Real Estate" value={stats.properties} link="/properties" />
        <Card title="Car Import / Sales " value={stats.cars} link="/cars" />
        <Card title="Transport Vehicles / Hiring" value={stats.transport} link="/transport" />
        <Card title="Sales & Marketing of General Goods" value={stats.products} link="/products" />
        <Card title="Total Sales" value={stats.sales} link="/sales" />
        <Card
  title="Revenue"
  value={`GHS ${stats.revenue.toLocaleString('en-GH')}`}
  link="/sales"
/>
        <Card title="Invoice" value="Create" link="/invoice" />
      </div>

      <h2 className="text-2xl font-bold mt-10 mb-4">Analytics</h2>

      <div className="flex gap-3 mb-6">
        <button
          onClick={exportToExcel}
          className="bg-green-500 text-white px-4 py-2 rounded shadow"
        >
          Export Excel
        </button>

        <button
          onClick={exportToPDF}
          className="bg-red-500 text-white px-4 py-2 rounded shadow"
        >
          Export PDF
        </button>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={() => setFilter('all')}
          className="px-4 py-2 bg-black text-white rounded"
        >
          All
        </button>
        <button
          onClick={() => setFilter('today')}
          className="px-4 py-2 bg-gray-200 rounded"
        >
          Today
        </button>
        <button
          onClick={() => setFilter('week')}
          className="px-4 py-2 bg-gray-200 rounded"
        >
          Week
        </button>
        <button
          onClick={() => setFilter('month')}
          className="px-4 py-2 bg-gray-200 rounded"
        >
          Month
        </button>
      </div>

      <button
        onClick={sendReport}
        className="bg-blue-600 text-white px-4 py-2 rounded shadow"
      >
        Send Report 📧
      </button>

      <div className="bg-white p-4 sm:p-6 rounded-2xl shadow mt-6">
        <h2 className="text-xl font-semibold mb-4">Sales Overview</h2>

        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <defs>
              <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>

            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />

            <Line
              type="monotone"
              dataKey="amount"
              stroke="#6366f1"
              strokeWidth={3}
              fill="url(#colorSales)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-4 sm:p-6 rounded-2xl shadow mt-6">
        <h2 className="text-xl font-semibold mb-4">Products by Category</h2>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={productData}>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>

            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="quantity" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-4 sm:p-6 rounded-2xl shadow mt-6">
        <h2 className="text-xl font-semibold mb-4">Product Categories</h2>

        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={categoryData}
              dataKey="value"
              nameKey="name"
              outerRadius={100}
            >
              {categoryData.map((entry, index) => (
                <Cell key={index} fill={`hsl(${index * 45}, 75%, 55%)`} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </main>
  )
}

function Card({
  title,
  value,
  link,
}: {
  title: string
  value: any
  link: string
}) {
  const router = useRouter()

  return (
    <div
      onClick={() => router.push(link)}
      className="bg-white/80 backdrop-blur-lg p-6 rounded-2xl shadow-lg hover:shadow-2xl transition cursor-pointer border border-gray-200 hover:scale-105"
    >
      <p className="text-gray-500 text-sm">{title}</p>
      <h2 className="text-3xl font-bold mt-2 text-indigo-600">{value}</h2>
    </div>
  )
}