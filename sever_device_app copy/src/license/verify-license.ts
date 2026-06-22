// import * as fs from 'fs'
// import * as crypto from 'crypto'

// import si from 'systeminformation'

// import { readFile } from '../utils/operation-file'

// // AES key và IV nên được nhúng trong code khi build .exe
// const AES_KEY = Buffer.from('2ccb0cf90cba41bbaf36801593cd59ad49c35130bf76673a98e5b74a6dceeef9', 'hex')
// const AES_IV = Buffer.from('0cba41bbaf36801593cd59ad49c35130', 'hex')

// async function verifyLicense() {
//   try {
//     const encrypted = await readFile('license.lic', '../build')
//     if (!encrypted) {
//       console.error('❌ License file not found!')
//       process.exit(1)
//     }
//     const encryptedBuffer = Buffer.from(encrypted, 'base64')

//     const decipher = crypto.createDecipheriv('aes-256-cbc', AES_KEY, AES_IV)
//     const decrypted = Buffer.concat([decipher.update(encryptedBuffer), decipher.final()])
//     const { license, signature } = JSON.parse(decrypted.toString('utf8'))

//     const currentUUID = (await si.system()).uuid

//     if (license.uuid !== currentUUID) {
//       console.error('❌ License has incorrect machine UUID!')
//       process.exit(1)
//     }

//     const publicKey = await readFile('public.pem', '../build')

//     if (!publicKey) {
//       console.error('❌ Public key not found!')
//       process.exit(1)
//     }

//     const verify = crypto.createVerify('SHA256')
//     verify.update(JSON.stringify(license))
//     verify.end()

//     const isValid = verify.verify(publicKey, signature, 'base64')

//     if (!isValid) {
//       console.error('❌ License signature is invalid!')
//       process.exit(1)
//     }

//     console.log('✅ License is valid and correct machine UUID !')
//   } catch {
//     console.log('❌ License is invalid!')
//     process.exit(1)
//   }
// }

// export default verifyLicense
