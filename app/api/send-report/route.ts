import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import jsPDF from 'jspdf'
import fs from 'fs'
import path from 'path'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function POST(req: Request) {
  try {
    const data = await req.json()

    // ✅ CREATE PDF
    const doc = new jsPDF()

// ✅ READ IMAGE FROM PUBLIC FOLDER
const filePath = path.join(process.cwd(), 'public', 'logo.jpeg')
const image = fs.readFileSync(filePath)
const base64Image = image.toString('base64')

// ✅ ADD IMAGE TO PDF
doc.addImage(
  `data:image/jpeg;base64,${base64Image}`,
  'JPEG',
  15,
  10,
  40,
  20
)

// ✅ COMPANY NAME
doc.setFontSize(14)
doc.text('Ainooson Group of Companies', 60, 20)

// ✅ REPORT TITLE
doc.setFontSize(12)
doc.text('Sales Report', 20, 40)
doc.setDrawColor(150) // gray line
doc.line(20, 45, 190, 45)

// ✅ DATA
data.forEach((item: any, index: number) => {
  doc.text(
    `${item.name}: GHS ${item.amount}`,
    20,
    50 + index * 10
  )
})

    // ✅ Convert PDF to base64
    const pdfBase64 = doc.output('datauristring')

    // ✅ SEND EMAIL WITH ATTACHMENT
    await resend.emails.send({
      from: 'Ainooson <onboarding@resend.dev>',
      to: ['maxwellowusuappiah13@gmail.com'],
      subject: 'Ainooson Sales Report (PDF)',
      html: `<p>Please find attached your sales report.</p>`,
      attachments: [
        {
          filename: 'sales-report.pdf',
          content: pdfBase64.split(',')[1], // remove prefix
        },
      ],
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json(
      { error: 'Failed to send PDF ❌' },
      { status: 500 }
    )
  }
}