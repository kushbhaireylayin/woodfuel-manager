import nodemailer from 'nodemailer'

// Create email transporter with working SSL settings
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true, // Use SSL
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
  tls: {
    rejectUnauthorized: false,
    ciphers: 'SSLv3'
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 10000
})

interface EmailOptions {
  to: string
  subject: string
  html: string
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  try {
    const info = await transporter.sendMail({
      from: `"WoodFueel Manager" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    })
    console.log('Email sent:', info.response)
    return true
  } catch (error) {
    console.error('Email send error:', error)
    return false
  }
}

// Format low stock email
export function formatLowStockEmail(stock: number, avgDailyUsage: number) {
  const daysRemaining = Math.floor(stock / (avgDailyUsage || 10))
  
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #d97706;">⚠️ Low Stock Alert - WoodFueel Manager</h2>
      <p>Dear Kitchen Manager,</p>
      <p>This is an automated alert from the WoodFueel Manager system at Dalai Lama Institute.</p>
      
      <div style="background-color: #fef3c7; padding: 15px; border-left: 4px solid #d97706; margin: 20px 0;">
        <p style="margin: 0; font-size: 18px; font-weight: bold;">Current Wood Stock: <span style="color: #d97706;">${Math.round(stock)} kg</span></p>
      </div>
      
      <p><strong>Action Required:</strong></p>
      <ul>
        <li>Stock is below the recommended threshold of 100 kg</li>
        <li>Please arrange to cut new wood from the campus resources</li>
        <li>Estimated days remaining: <strong>${daysRemaining} days</strong> based on current usage</li>
      </ul>
      
      <p>To view detailed inventory and usage reports, please visit:</p>
      <p><a href="http://localhost:3000/inventory" style="background-color: #10b981; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Inventory →</a></p>
      
      <hr style="margin: 30px 0;" />
      
      <p style="color: #6b7280; font-size: 12px;">This is an automated message from WoodFueel Manager. Please do not reply to this email.</p>
    </div>
  `
}

export function formatCriticalStockEmail(stock: number) {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #dc2626;">🔴 CRITICAL - Immediate Action Required!</h2>
      <p>Dear Kitchen Manager,</p>
      <p><strong style="color: #dc2626;">URGENT:</strong> Wood stock is critically low!</p>
      
      <div style="background-color: #fee2e2; padding: 15px; border-left: 4px solid #dc2626; margin: 20px 0;">
        <p style="margin: 0; font-size: 20px; font-weight: bold;">Only <span style="color: #dc2626;">${Math.round(stock)} kg</span> of wood remaining!</p>
      </div>
      
      <p><strong>Immediate Actions Required:</strong></p>
      <ul>
        <li>Cut new wood immediately</li>
        <li>Inform the kitchen staff to use wood sparingly</li>
        <li>Consider alternative fuel sources if possible</li>
      </ul>
      
      <p style="margin-top: 20px;"><a href="http://localhost:3000/inventory" style="background-color: #dc2626; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View Inventory →</a></p>
      
      <hr style="margin: 30px 0;" />
      <p style="color: #6b7280; font-size: 12px;">This is an automated alert from WoodFueel Manager.</p>
    </div>
  `
}