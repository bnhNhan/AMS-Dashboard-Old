import { readFile } from './operation-file'

const configData = readFile('config.json', './') || '{}'

export default configData

// import path from 'path'
// import fs from 'fs'
// console.log('configPath', process.cwd())

// const configPath = path.join(process.cwd(), './workplacess/techlinks/ojbBN/node_sever_official_cloud/build/config.json') // Đường dẫn tương đối từ nơi chạy app
// const configContent = fs.readFileSync(configPath, 'utf-8')
// const configData = JSON.parse(configContent)

// export default configData

/// Đúng trên MACOS
// import path from 'path'
// import fs from 'fs'

// // Đường dẫn tới file thực thi (my-app hoặc node.exe)
// const execPath = process.execPath

// // Thư mục chứa file thực thi (ví dụ: /Users/abc/dist)
// const execDir = path.dirname(execPath)

// console.log('execDir:', execDir)

// // Đường dẫn tới file config.json nằm cùng thư mục với file .exe
// const configPath = path.join(execDir, 'config.json')

// const configContent = fs.readFileSync(configPath, 'utf-8')
// const configData = JSON.parse(configContent)

// export default configData
