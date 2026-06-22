import os from 'os'

declare global {
  namespace NodeJS {
    interface Process {
      pkg?: {
        entrypoint: string
        defaultEntrypoint: string
      }
    }
  }
}

function checkEnvironment() {
  const platform = os.platform() // 'win32', 'darwin', 'linux', etc.
  let env = process.env.NODE_ENV || 'development' // fallback nếu không có NODE_ENV

  let osName: string

  switch (platform) {
    case 'win32':
      osName = 'Windows'
      break
    case 'darwin':
      osName = 'macOS'
      break
    case 'linux':
      osName = 'Linux'
      break
    default:
      osName = `Unknown (${platform})`
  }

  const isPkg = typeof process.pkg !== 'undefined'
  if (isPkg) {
    env = 'production' // ép cứng nếu chạy từ .exe
  }

  //console.log(`OS: ${osName}`)
  //console.log('env', env)
  //console.log(`Environment: ${env === 'production' ? 'Production' : 'Development'}`)

  return { os: osName, environment: env }
}

export default checkEnvironment
