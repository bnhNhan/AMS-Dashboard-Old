import * as nodemailer from 'nodemailer'

// Interface for email configuration
interface EmailConfig {
  host: string
  port: number
  secure: boolean
  auth: {
    user: string
    pass: string
  }
}

// Interface for email content
interface EmailContent {
  to: string | string[]
  subject: string
  text?: string
  html?: string
  attachments?: Array<{
    filename: string
    content: Buffer | string
    contentType?: string
  }>
}

// Gmail configuration
const gmailConfig: EmailConfig = {
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // true for 465, false for other ports
  auth: {
    user: 'buinguyenhieunhan7100@gmail.com',
    pass: 'hzox lxwg ssto ukuw' // App Password (không có khoảng trắng)
  }
}

// Create transporter for Gmail
const createGmailTransporter = () => {
  return nodemailer.createTransport(gmailConfig)
}

// Main function to send email alert
export const sendEmailAlert = async (emailContent: EmailContent): Promise<boolean> => {
  try {
    const transporter = createGmailTransporter()

    // Verify connection configuration
    await transporter.verify()
    console.log('Gmail SMTP connection verified successfully')

    // Send email
    const info = await transporter.sendMail({
      from: `"SMC training kit SiF400 & AMS" <${gmailConfig.auth.user}>`,
      to: emailContent.to,
      subject: emailContent.subject,
      text: emailContent.text,
      html: emailContent.html,
      attachments: emailContent.attachments
    })

    console.log('Email sent successfully:', info.messageId)
    return true
  } catch (error: any) {
    // Xử lý lỗi chi tiết hơn
    if (error?.code === 'EAUTH') {
      console.error('❌ Gmail Authentication Error:')
      console.error('   - App Password không hợp lệ hoặc đã hết hạn')
      console.error('   - Vui lòng tạo App Password mới tại: https://myaccount.google.com/apppasswords')
      console.error('   - Đảm bảo 2-Step Verification đã được bật')
      console.error('   - App Password phải là 16 ký tự, không có khoảng trắng')
    } else {
      console.error('Error sending email:', error?.message || error)
    }
    return false
  }
}

// Function to send device alert email
export const sendDeviceAlert = async ({
  subjectEmail = { name: '', type: '' },
  content = {
    nameMachine: '',
    message: '',
    value: ''
  },
  recipientEmail = ''
}: {
  subjectEmail: { name: string; type: string }
  content: { nameMachine: string; message: string; value: string }
  recipientEmail: string | string[]
}): Promise<boolean> => {
  const subject = `🚨 SMC-Vietnam SiF400 & AMS Alert`

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #d32f2f; border-bottom: 2px solid #d32f2f; padding-bottom: 10px;">
        🚨 Station Alert Notification 
      </h2>
      
      <div style="background-color: #fff3e0; padding: 15px; border-left: 4px solid #ff9800; margin: 20px 0;">
        <h3 style="margin: 0; color: #e65100;">Station Information</h3>
        <p style="margin: 5px 0;"><strong>Station Name:</strong> ${content.nameMachine}</p>
        <p style="margin: 5px 0;"><strong>Alert Type:</strong> ${subjectEmail.type}</p>
        <p style="margin: 5px 0;"><strong>Timestamp:</strong> ${new Date().toLocaleString()}</p>
      </div>
      
        <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px;">
          <h3 style="margin: 0 0 10px 0; color: #333;">Alert message</h3>
          <p style="margin: 10px 0 0 0; font-weight: bold; color: #d32f2f;"> ${content.value}</p>
        </div>
      
      <div style="margin-top: 20px; padding: 15px; background-color: #e3f2fd; border-radius: 5px;">
        <p style="margin: 0; color: #1976d2;">
          <strong>Note:</strong> This is an automated alert from your device monitoring system.
          Please check your device status and take appropriate action if necessary.
        </p>
      </div>
      
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
      <p style="color: #666; font-size: 12px; text-align: center;">
        This email was sent automatically form the station SiF400 & AMS monitoring system
      </p>
    </div>
  `

  const textContent = `
Station SiF400 Alert Notification

Station Information:
- Device Name: ${content.nameMachine}
- Alert Type: ${subjectEmail.type}
- Timestamp: ${new Date().toLocaleString()}



Note: This is an automated alert from your device monitoring system.
Please check your device status and take appropriate action if necessary.

---
This email was sent automatically form the SIF400 & AMS  
  `

  return await sendEmailAlert({
    to: recipientEmail,
    subject,
    text: textContent,
    html: htmlContent
  })
}

// Function to send system status email
export const sendSystemStatusEmail = async (
  status: 'online' | 'offline' | 'error',
  systemName: string,
  details: string,
  recipientEmail: string | string[]
): Promise<boolean> => {
  const statusEmoji = status === 'online' ? '✅' : status === 'offline' ? '❌' : '⚠️'
  const statusColor = status === 'online' ? '#4caf50' : status === 'offline' ? '#f44336' : '#ff9800'

  const subject = `${statusEmoji} System Status: ${systemName} is ${status.toUpperCase()}`

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: ${statusColor}; border-bottom: 2px solid ${statusColor}; padding-bottom: 10px;">
        ${statusEmoji} System Status Update
      </h2>
      
      <div style="background-color: ${status === 'online' ? '#e8f5e8' : status === 'offline' ? '#ffebee' : '#fff3e0'}; 
                  padding: 15px; border-left: 4px solid ${statusColor}; margin: 20px 0;">
        <h3 style="margin: 0; color: ${statusColor};">System Information</h3>
        <p style="margin: 5px 0;"><strong>System Name:</strong> ${systemName}</p>
        <p style="margin: 5px 0;"><strong>Status:</strong> ${status.toUpperCase()}</p>
        <p style="margin: 5px 0;"><strong>Timestamp:</strong> ${new Date().toLocaleString()}</p>
      </div>
      
      <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px;">
        <h3 style="margin: 0 0 10px 0; color: #333;">Details</h3>
        <p style="margin: 0; line-height: 1.5;">${details}</p>
      </div>
      
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
      <p style="color: #666; font-size: 12px; text-align: center;">
        This email was sent automatically by the Device Alert System
      </p>
    </div>
  `

  return await sendEmailAlert({
    to: recipientEmail,
    subject,
    html: htmlContent
  })
}

// Function to send email with attachment
export const sendEmailWithAttachment = async (
  to: string | string[],
  subject: string,
  message: string,
  attachmentPath: string,
  attachmentName: string
): Promise<boolean> => {
  const fs = require('fs')

  try {
    const attachmentContent = fs.readFileSync(attachmentPath)

    return await sendEmailAlert({
      to,
      subject,
      text: message,
      html: `<p>${message}</p>`,
      attachments: [
        {
          filename: attachmentName,
          content: attachmentContent
        }
      ]
    })
  } catch (error) {
    console.error('Error reading attachment file:', error)
    return false
  }
}

// Example usage function
// export const exampleUsage = async () => {
//   // Example 1: Send device alert
//   await sendDeviceAlert(
//     'Temperature Sensor 01',
//     'High Temperature',
//     'Temperature has exceeded the threshold limit of 80°C. Current reading: 85°C',
//     'admin@company.com'
//   )

//   // Example 2: Send system status
//   await sendSystemStatusEmail('online', 'Main Server', 'All systems are running normally. No issues detected.', [
//     'admin@company.com',
//     'monitor@company.com'
//   ])

//   // Example 3: Send email with attachment
//   await sendEmailWithAttachment(
//     'reports@company.com',
//     'Daily Report',
//     'Please find the daily system report attached.',
//     './reports/daily-report.pdf',
//     'daily-report.pdf'
//   )
// }
