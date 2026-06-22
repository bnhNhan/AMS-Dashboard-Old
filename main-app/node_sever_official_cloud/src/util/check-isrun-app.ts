import * as net from 'net'

async function isRunApp() {
  const LOCK_PORT = 52999
  const server = net.createServer().listen(LOCK_PORT)

  server.on('listening', () => {
    console.log('✅ App runing...')
    // 👇 App logic ở đây
  })
  server.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.error('🚫 App is running. Exit...')
      process.exit(1)
    } else {
      throw err
    }
  })
}

export default isRunApp
