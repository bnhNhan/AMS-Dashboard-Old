import * as net from 'net'

const LOCK_HOST = '127.0.0.1'
const LOCK_PORT = 52999

let lockServer: net.Server | null = null

/** Chặn chạy trùng: instance thứ 2 không bind được cổng lock → thoát */
export function acquireSingleInstanceLock(): Promise<void> {
  return new Promise((resolve, reject) => {
    const server = net.createServer()

    server.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE') {
        console.error('🚫 Ứng dụng đang chạy. Chỉ cho phép 1 tiến trình (exe/pkg).')
        process.exit(1)
        return
      }
      reject(err)
    })

    server.listen(LOCK_PORT, LOCK_HOST, () => {
      lockServer = server
      console.log(`✅ Single instance lock (${LOCK_HOST}:${LOCK_PORT})`)
      resolve()
    })
  })
}

export function releaseSingleInstanceLock(): void {
  if (lockServer) {
    lockServer.close()
    lockServer = null
  }
}

export function shouldEnforceSingleInstance(): boolean {
  const isPkg = typeof process.pkg !== 'undefined'
  const isProduction = process.env.NODE_ENV === 'production'
  return isPkg || isProduction
}
