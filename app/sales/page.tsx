'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import BackButton from '../components/BackButton'

export default function SalesPage() {
  const [sales, setSales] = useState<any[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null)
  const [customerInvoices, setCustomerInvoices] = useState<any[]>([])

  useEffect(() => {
    fetchSales()
  }, [])

  // ✅ FETCH ALL CUSTOMER REVENUE (FROM INVOICES ONLY)
  const fetchSales = async () => {
    const { data: invoiceData } = await supabase
      .from('invoices')
      .select('invoice_number, total, customer_name, created_at')

    const groupedInvoices: any = {}

    ;(invoiceData || []).forEach((i: any) => {
      if (!groupedInvoices[i.invoice_number]) {
        groupedInvoices[i.invoice_number] = {
          customer_name: i.customer_name,
          amount: 0,
          created_at: i.created_at,
        }
      }

      groupedInvoices[i.invoice_number].amount += Number(i.total)
    })

    const invoiceSales = Object.values(groupedInvoices)

    setSales(invoiceSales)
  }

  // ✅ FETCH CUSTOMER FULL INVOICE DETAILS
  const fetchCustomerInvoice = async (customerName: string) => {
    // Toggle open/close
    if (selectedCustomer === customerName) {
      setSelectedCustomer(null)
      setCustomerInvoices([])
      return
    }

    const { data } = await supabase
      .from('invoices')
      .select('*')
      .eq('customer_name', customerName)

    setCustomerInvoices(data || [])
    setSelectedCustomer(customerName)
  }

  return (
    <main className="p-6">
      <BackButton />
      <h1 className="text-2xl font-bold mb-4">Customer Revenue</h1>

      {/* LIST */}
      {sales.map((s, index) => (
        <div key={index} className="mb-3">

          {/* 🔹 CLICKABLE CUSTOMER */}
          <div
            onClick={() => fetchCustomerInvoice(s.customer_name)}
            className="border p-3 cursor-pointer hover:bg-gray-100 rounded"
          >
            <strong>{s.customer_name}</strong> — GHS {Number(s.amount).toLocaleString()}
          </div>

          {/* 🔹 EXPANDED VIEW */}
          {selectedCustomer === s.customer_name && customerInvoices.length > 0 && (
            <div className="ml-4 mt-2 border p-3 bg-gray-50 rounded">

              <h3 className="font-bold mb-2">Items Purchased:</h3>

              {customerInvoices.map((item, i) => (
                <div key={i} className="flex justify-between text-sm border-b py-1">
                  <span>{item.product_name}</span>
                  <span>
                    {item.quantity} × GHS {item.price} = GHS {item.total}
                  </span>
                </div>
              ))}

            </div>
          )}

        </div>
      ))}
    </main>
  )
}