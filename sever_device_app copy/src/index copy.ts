import express from 'express'
import cors from 'cors'

import { runAllDevice } from './controllers/opcua/run-all-device'

import configData from './utils/setting'
import checkEnvironment from './utils/check-os'
import opcuaRouter from './routers/opcua.route'
import userRouter from './routers/user.route.'
import { updateFileOpcUa } from './utils/operation-file'
import { disconnectMQTT } from './protocol/mqtt/connection'
import { checkPath } from './utils/operation-file'

checkPath()

//process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
const app = express()

// Middleware
//app.use(cors())
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'] }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use('/api/device', opcuaRouter)
app.use('/auth', userRouter)

console.log('configData', configData)

const port = checkEnvironment().environment === 'production' ? configData?.client?.port || 3005 : 3005

updateFileOpcUa([], 'clear')

process.on('SIGINT', () => {
  updateFileOpcUa([], 'clear')
  disconnectMQTT()
}) // Ctrl+C
process.on('SIGTERM', () => {
  updateFileOpcUa([], 'clear')
  disconnectMQTT()
}) // Hệ điều hành yêu cầu dừng
process.on('exit', () => {
  updateFileOpcUa([], 'clear')
  disconnectMQTT()
})

runAllDevice(configData?.user?.userId)

// Start server
app.listen(port, configData?.client?.host, () => {
  console.log(`🚀 Server is running on http://${configData?.client?.host || '0.0.0.0'}:${port}`)
})

//runAllDevice(configData.user.userId)
