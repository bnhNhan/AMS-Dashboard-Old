type OpcUaDeviceSession = {
  deviceId: string
  stop: () => void
  cleanup: () => Promise<void>
}

const sessions = new Map<string, OpcUaDeviceSession>()

export function registerOpcUaSession(deviceId: string, session: OpcUaDeviceSession) {
  if (!deviceId) return
  sessions.set(deviceId, session)
  console.log(`📋 OPC UA session registered: ${deviceId} (total: ${sessions.size})`)
}

export function unregisterOpcUaSession(deviceId: string) {
  if (!deviceId) return
  sessions.delete(deviceId)
  console.log(`📋 OPC UA session removed: ${deviceId} (total: ${sessions.size})`)
}

export function getOpcUaSessionCount(): number {
  return sessions.size
}

/** Dừng loop và disconnect toàn bộ OPC UA trong process trước khi thoát app */
export async function disconnectAllOpcUa(): Promise<void> {
  const list = [...sessions.values()]
  if (list.length === 0) {
    console.log('ℹ️ No OPC UA sessions to disconnect')
    return
  }

  console.log(`\n🛑 Disconnecting ${list.length} OPC UA session(s)...`)

  for (const session of list) {
    try {
      session.stop()
    } catch (err) {
      console.error(`❌ Stop loops failed (${session.deviceId}):`, err)
    }
  }

  const results = await Promise.allSettled(list.map((session) => session.cleanup()))

  results.forEach((result, index) => {
    const deviceId = list[index].deviceId
    if (result.status === 'rejected') {
      console.error(`❌ Cleanup failed (${deviceId}):`, result.reason)
    }
  })

  sessions.clear()
  console.log('✅ All OPC UA sessions disconnected')
}
