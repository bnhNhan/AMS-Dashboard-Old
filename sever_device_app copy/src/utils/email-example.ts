// import { sendDeviceAlert, sendSystemStatusEmail, sendEmailWithAttachment, sendEmailAlert } from './form-email-alert'

// // Example: How to use the email functions

// // 1. Send a device alert
// export const sendTemperatureAlert = async () => {
//   const success = await sendDeviceAlert(
//     'Temperature Sensor 01',
//     'High Temperature Alert',
//     'Temperature has exceeded the threshold limit of 80°C. Current reading: 85°C. Please check the cooling system immediately.',
//     'admin@company.com'
//   )

//   if (success) {
//     console.log('Temperature alert sent successfully')
//   } else {
//     console.log('Failed to send temperature alert')
//   }
// }

// // 2. Send system status update
// export const sendSystemOnlineAlert = async () => {
//   const success = await sendSystemStatusEmail(
//     'online',
//     'Main Production Server',
//     'All systems are running normally. CPU usage: 45%, Memory usage: 60%, Disk space: 78% available.',
//     ['admin@company.com', 'monitor@company.com', 'tech@company.com']
//   )

//   if (success) {
//     console.log('System status update sent successfully')
//   } else {
//     console.log('Failed to send system status update')
//   }
// }

// // 3. Send custom email
// export const sendCustomEmail = async () => {
//   const success = await sendEmailAlert({
//     to: 'reports@company.com',
//     subject: 'Daily Production Report',
//     html: `
//       <h2>Daily Production Report</h2>
//       <p>Date: ${new Date().toLocaleDateString()}</p>
//       <ul>
//         <li>Total Production: 1,250 units</li>
//         <li>Quality Rate: 98.5%</li>
//         <li>Downtime: 2.3 hours</li>
//         <li>Efficiency: 94.2%</li>
//       </ul>
//       <p>All systems are operating within normal parameters.</p>
//     `,
//     text: `
// Daily Production Report
// Date: ${new Date().toLocaleDateString()}

// - Total Production: 1,250 units
// - Quality Rate: 98.5%
// - Downtime: 2.3 hours
// - Efficiency: 94.2%

// All systems are operating within normal parameters.
//     `
//   })

//   if (success) {
//     console.log('Custom email sent successfully')
//   } else {
//     console.log('Failed to send custom email')
//   }
// }

// // 4. Send email with attachment (example)
// export const sendReportWithAttachment = async () => {
//   const success = await sendEmailWithAttachment(
//     'reports@company.com',
//     'Weekly System Report',
//     'Please find the weekly system report attached. The report includes system performance metrics, device status, and recommendations.',
//     './reports/weekly-report.pdf',
//     'weekly-system-report.pdf'
//   )

//   if (success) {
//     console.log('Report with attachment sent successfully')
//   } else {
//     console.log('Failed to send report with attachment')
//   }
// }

// // 5. Send multiple alerts
// export const sendMultipleAlerts = async () => {
//   const alerts = [
//     {
//       deviceName: 'Pressure Sensor A1',
//       alertType: 'Low Pressure',
//       message: 'Pressure reading below threshold: 2.1 bar (minimum: 2.5 bar)',
//       email: 'maintenance@company.com'
//     },
//     {
//       deviceName: 'Temperature Sensor B2',
//       alertType: 'Temperature Fluctuation',
//       message: 'Temperature variance detected: ±5°C in the last hour',
//       email: 'quality@company.com'
//     },
//     {
//       deviceName: 'Vibration Monitor C3',
//       alertType: 'High Vibration',
//       message: 'Vibration levels exceed normal range: 4.2 g (normal: <3.0 g)',
//       email: 'safety@company.com'
//     }
//   ]

//   const results = await Promise.all(
//     alerts.map((alert) => sendDeviceAlert(alert.deviceName, alert.alertType, alert.message, alert.email))
//   )

//   const successCount = results.filter((result) => result).length
//   console.log(`Sent ${successCount}/${alerts.length} alerts successfully`)
// }

// // Environment setup instructions
// export const setupInstructions = () => {
//   console.log(`
// 📧 Gmail Email Setup Instructions:

// 1. Enable 2-Factor Authentication on your Gmail account
// 2. Generate an App Password:
//    - Go to Google Account settings
//    - Security → 2-Step Verification → App passwords
//    - Generate a new app password for "Mail"
//    - Copy the 16-character password

// 3. Set environment variables:
//    export GMAIL_USER="your-email@gmail.com"
//    export GMAIL_APP_PASSWORD="your-16-character-app-password"

// 4. Or create a .env file in your project root:
//    GMAIL_USER=your-email@gmail.com
//    GMAIL_APP_PASSWORD=your-16-character-app-password

// 5. Install dotenv package if using .env file:
//    npm install dotenv

// 6. Load environment variables in your main file:
//    require('dotenv').config();
//   `)
// }
