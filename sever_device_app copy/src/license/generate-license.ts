// // Tạo license và mã hóa bằng AES + ký bằng RSA
// import * as crypto from 'crypto'
// import si from 'systeminformation'

// import { writeFile, readFile } from '../utils/operation-file'

// // const AES_KEY = crypto.randomBytes(32) // 32 bytes = 256 bits
// // const AES_IV = crypto.randomBytes(16) // 16 bytes = 128 bits
// const AES_KEY = Buffer.from('2ccb0cf90cba41bbaf36801593cd59ad49c35130bf76673a98e5b74a6dceeef9', 'hex')
// const AES_IV = Buffer.from('0cba41bbaf36801593cd59ad49c35130', 'hex')

// // console.log('AES_KEY', AES_KEY)
// // console.log('AES_IV', AES_IV)

// //writeFile('aes_key.bin', AES_KEY, '../build')
// //writeFile('aes_iv.bin', AES_IV, '../build')

// async function createLicense() {
//   const system = await si.system()

//   const licenseData = {
//     uuid: system.uuid,
//     customer: 'Cty Techlink',
//     expire: '2025-12-31'
//   }

//   const privateKey = await readFile('private.pem' as string, '../build')

//   if (!privateKey) {
//     throw new Error('Private key not found')
//   }

//   const sign = crypto.createSign('SHA256')
//   sign.update(JSON.stringify(licenseData))
//   sign.end()

//   const signature = sign.sign(privateKey, 'base64')

//   const licenseFull = {
//     license: licenseData,
//     signature
//   }

//   // Mã hóa licenseFull bằng AES-256-CBC
//   const json = JSON.stringify(licenseFull)
//   const cipher = crypto.createCipheriv('aes-256-cbc', AES_KEY, AES_IV)
//   const encrypted = Buffer.concat([cipher.update(json, 'utf8'), cipher.final()])

//   writeFile('license.lic', encrypted.toString('base64'), '../build')
//   console.log('✅ License đã được tạo và mã hóa.')
// }

// createLicense()
