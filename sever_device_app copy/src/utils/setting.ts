import { readFile } from './operation-file'

const configData = readFile('config-device.json', './') || '{}'

export default configData
