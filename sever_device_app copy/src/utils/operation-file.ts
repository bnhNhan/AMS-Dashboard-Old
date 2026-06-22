import fs from 'fs'
import path from 'path'
import os from 'os'

import checkEnvironment from './check-os'

const checkOS = checkEnvironment()

function checkPath() {
  //console.log('os.tmpdir()', os.tmpdir())
  console.log('process.cwd()', process.cwd())
  //console.log('__dirname', __dirname)
  //console.log('__filename', __filename)
  //console.log('process.execPath', process.execPath)
  //console.log('path.dirname(process.execPath', path.dirname(process.execPath))
  //console.log('Main entry:', require.main?.filename)
  //console.log('Main', path.join(path.dirname(require?.main?.filename || ''), '../build', 'config.json'))
}

function readFile(nameFile: string, pathUrl: string) {
  try {
    if (
      (checkOS.os === 'macOS' || checkOS.os === 'Linux' || checkOS.os === 'Windows') &&
      checkOS.environment === 'production'
    ) {
      const pathMeage = path.join(process.cwd(), nameFile)

      console.log('pathMeage 1', pathMeage)
      if (!fs.existsSync(pathMeage)) {
        return null
      }
      //console.log('pathMeage', pathMeage)
      return JSON.parse(fs.readFileSync(pathMeage, 'utf8'))
    } else {
      const pathMeage = path.join(path.dirname(require?.main?.filename || ''), pathUrl, nameFile)
      console.log('pathMeage 2', pathMeage)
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
      //console.log('pathMeage', pathMeage)
      // Ensure parent directory exists; allow creating new file
      fs.mkdirSync(path.dirname(pathMeage), { recursive: true })
      return fs.writeFileSync(pathMeage, JSON.stringify(data, null, 2), 'utf-8')
    } else {
      // Đúng khi dev trên MACOS
      //const pathMeage = path.join(path.dirname(require?.main?.filename || ''), '../build', nameFile)
      const pathMeage = path.join(path.dirname(require?.main?.filename || ''), pathUrl, nameFile)
      //console.log('pathMeage', pathMeage)
      return fs.writeFileSync(pathMeage, JSON.stringify(data, null, 2), 'utf-8')
    }
  } catch {
    console.log('❌ Write file error!')
    return null
  }
}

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
      //console.log('pathMeage', pathMeage)
      fs.mkdirSync(path.dirname(pathMeage), { recursive: true })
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
      //console.log('pathMeage', pathMeage)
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
    const isProd =
      (checkOS.os === 'macOS' || checkOS.os === 'Linux' || checkOS.os === 'Windows') &&
      checkOS.environment === 'production'
    const pathMeage = isProd
      ? path.join(process.cwd(), 'opcua.json')
      : path.join(path.dirname(require?.main?.filename || ''), 'opcua.json')
    //console.log('pathMeage', pathMeage)
    fs.mkdirSync(path.dirname(pathMeage), { recursive: true })
    return fs.writeFileSync(pathMeage, JSON.stringify(dataFile, null, 2), 'utf-8')
  } catch {
    console.log('❌ Update file error!')
    return null
  }
}

//updateFile('config.json', '../build', 'user', 'userId', '1')

export { readFile, writeFile, updateFile, checkPath, updateFileOpcUa }
