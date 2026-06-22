import { runAllDevice } from './controllers/opcua/run-all-device'

import configData from './utils/setting'
import { updateFileOpcUa, checkPath } from './utils/operation-file'
import { disconnectMQTT } from './protocol/mqtt/connection'
import { disconnectAllOpcUa } from './protocol/opcua/opcua-registry'
import {
  acquireSingleInstanceLock,
  releaseSingleInstanceLock,
  shouldEnforceSingleInstance
} from './utils/check-isrun-app'

let isShuttingDown = false

async function shutdownApp(signal: string) {
  if (isShuttingDown) return
  isShuttingDown = true

  console.log(`\n🛑 Shutting down (${signal})...`)

  try {
    await disconnectAllOpcUa()
    await disconnectMQTT()
    updateFileOpcUa([], 'clear')
    console.log('✅ Shutdown complete')
  } catch (err) {
    console.error('❌ Shutdown error:', err)
  } finally {
    releaseSingleInstanceLock()
    process.exit(0)
  }
}

async function main() {
  if (shouldEnforceSingleInstance()) {
    await acquireSingleInstanceLock()
  }

  checkPath()
  console.log('configData', configData)

  updateFileOpcUa([], 'clear')

  process.on('SIGINT', () => {
    void shutdownApp('SIGINT')
  })
  process.on('SIGTERM', () => {
    void shutdownApp('SIGTERM')
  })

  await runAllDevice(configData?.user?.userId)
}

main().catch((err) => {
  console.error('❌ Failed to start app:', err)
  releaseSingleInstanceLock()
  process.exit(1)
})
