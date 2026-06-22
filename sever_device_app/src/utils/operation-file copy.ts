import fs from 'fs'
import path from 'path'

import checkEnvironment from './check-os'

const checkOS = checkEnvironment()

function checkPath() {
  // console.log('os.tmpdir()', os.tmpdir())
  console.log('process.cwd()', process.cwd())
  // console.log('__dirname', __dirname)
  // console.log('__filename', __filename)
  // console.log('process.execPath', process.execPath)
  // console.log('path.dirname(process.execPath', path.dirname(process.execPath))
  // console.log('Main entry:', require.main?.filename)

  //console.log('Main', path.join(path.dirname(require?.main?.filename || ''), '../build', 'config.json'))
}

function readFile(nameFile: string, pathUrl: string) {
  try {
    if (
      (checkOS.os === 'macOS' || checkOS.os === 'Linux' || checkOS.os === 'Windows') &&
      checkOS.environment === 'production'
    ) {
      const pathMeage = path.join(process.cwd(), nameFile)
      if (!fs.existsSync(pathMeage)) {
        return null
      }
      console.log('pathMeage', pathMeage)
      return JSON.parse(fs.readFileSync(pathMeage, 'utf8'))
    } else {
      const pathMeage = path.join(path.dirname(require?.main?.filename || ''), pathUrl, nameFile)
      console.log('pathMeage', pathMeage)
      return JSON.parse(fs.readFileSync(pathMeage, 'utf8'))
    }
  } catch {
    console.log('❌ Read file error!')
    return null
  }
}

// readFile('config.json', '../build')

function writeFile(nameFile: string, data: any, pathUrl: string) {
  try {
    if (
      (checkOS.os === 'macOS' || checkOS.os === 'Linux' || checkOS.os === 'Windows') &&
      checkOS.environment === 'production'
    ) {
      // Đúng khi build chay .exe trên MACOS đường dẫn thực tế /Users/buinguyenhieunhan/hieunhan.json
      const pathMeage = path.join(process.cwd(), nameFile)
      if (!fs.existsSync(pathMeage)) {
        return null
      }
      console.log('pathMeage', pathMeage)
      return fs.writeFileSync(pathMeage, JSON.stringify(data, null, 2), 'utf-8')
    } else {
      // Đúng khi dev trên MACOS
      //const pathMeage = path.join(path.dirname(require?.main?.filename || ''), '../build', nameFile)
      const pathMeage = path.join(path.dirname(require?.main?.filename || ''), pathUrl, nameFile)
      console.log('pathMeage', pathMeage)
      return fs.writeFileSync(pathMeage, JSON.stringify(data, null, 2), 'utf-8')
    }
  } catch {
    console.log('❌ Write file error!')
    return null
  }
}

// writeFile(
//   'config.json',
//   {
//     brokerMqtt: {
//       host: '0.0.0.0',
//       port: 1883,
//       protocol: 'mqtt',
//       username: 'admin',
//       password: 'public'
//     },
//     server: {
//       protocol: 'http',
//       host: '0.0.0.0',
//       port: 4000
//     },
//     user: {
//       userId: '6849241ff513df9f45f02bb3'
//     }
//   },
//   '../build'
// )

async function updateFile(nameFile: string, pathUrl: string, key: string, field: string, data: any) {
  try {
    if (
      (checkOS.os === 'macOS' || checkOS.os === 'Linux' || checkOS.os === 'Windows') &&
      checkOS.environment === 'production'
    ) {
      const dataFile = await readFile(nameFile, pathUrl)
      if (!dataFile) {
        return null
      }
      //const dataFileJson = JSON.parse(dataFile)
      dataFile[key] = {
        ...dataFile[key],
        [field]: data
      }
      const pathMeage = path.join(process.cwd(), nameFile)
      console.log('pathMeage', pathMeage)
      return fs.writeFileSync(pathMeage, JSON.stringify(dataFile, null, 2), 'utf-8')
    } else {
      const dataFile = readFile(nameFile, pathUrl)
      if (!dataFile) {
        return null
      }
      //const dataFileJson = JSON.parse(dataFile)
      dataFile[key] = {
        ...dataFile[key],
        [field]: data
      }
      const pathMeage = path.join(path.dirname(require?.main?.filename || ''), pathUrl, nameFile)
      console.log('pathMeage', pathMeage)
      return fs.writeFileSync(pathMeage, JSON.stringify(dataFile, null, 2), 'utf-8')
    }
  } catch {
    console.log('❌ Update file error!')
    return null
  }
}

async function updateFileOpcUa(data: any, action: string) {
  try {
    let dataFile = readFile('opcua.json', './') || []
    if (!dataFile) {
      return null
    }
    if (action === 'add') {
      dataFile.push(data)
    } else if (action === 'update') {
      dataFile[data.id] = data
    } else if (action === 'delete') {
      dataFile = dataFile.filter((item: any) => item !== data)
    } else if (action === 'clear') {
      dataFile = []
    } else if (action === 'updateAll') {
      dataFile = data
    } else if (action === 'getFile') {
      return dataFile
    }
    const pathMeage = path.join(path.dirname(require?.main?.filename || ''), 'opcua.json')
    console.log('pathMeage sai nek sai nek', pathMeage)
    return fs.writeFileSync(pathMeage, JSON.stringify(dataFile, null, 2), 'utf-8')
  } catch {
    console.log('❌ Update file error!')
    return null
  }
}

//updateFile('config.json', '../build', 'user', 'userId', '1')

export { readFile, writeFile, updateFile, checkPath, updateFileOpcUa }
