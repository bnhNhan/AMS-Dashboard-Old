import { Collection, ObjectId } from 'mongodb'

import { getDB } from '../../config/mongodb/conection'
//import LanguageType from '../utilities'

import {
  //ClientSession,
  OPCUAClientOptions,
  UserIdentityInfo,
  CreateSubscriptionRequestOptions,
  ReadValueIdOptions,
  MonitoringParametersOptions,
  TimestampsToReturn
} from 'node-opcua'

// Transport Layer	Encoding	URL Scheme	Mô hình	Ghi chú
// TCP (UA-TCP)	Binary	opc.tcp://	Client/Server	Phổ biến nhất
// HTTPS	JSON/Binary	https://	Client/Server	Dùng trong web
// WebSocket	JSON/Binary	ws://, wss://	Client/Server	Web dashboard
// MQTT	JSON/UADP	(MQTT broker)	Pub/Sub	IIoT, đẩy dữ liệu
// UDP Multicast	UADP	(n/a)	Pub/Sub	Real-time, không reliable
// AMQP	JSON/UADP	(broker AMQP)	Pub/Sub	Cloud, hybrid

// interface SettingType {
//   endpointMustExist?: boolean // Có cần endpoint chính xác không
//   connectionStrategy?: ConnectionStrategy // Chiến lược retry kết nối
//   securityMode: string // None, Sign, SignAndEncrypt
//   securityPolicy: string // None, Basic256, Basic256Sha256...
//   applicationName?: string // Tên ứng dụng
//   certificateFile?: string // File chứng chỉ (PEM)
//   privateKeyFile?: string // File khóa riêng (PEM)
//   keepSessionAlive?: boolean // Tự động giữ session
//   defaultSecureTokenLifetime?: number // ms (thời gian sống của token)
//   connectionTimeout?: number // ms
//   transportSettings?: any // Tùy chỉnh TCP transport
//   endpointSelectionStrategy?: any // Chiến lược chọn endpoint
//   clientName?: string // Tên client (gợi nhớ)
//   requestedSessionTimeout?: number // Thời gian session (ms)
//   tokenRenewalInterval?: number // Khoảng thời gian làm mới token
//   localeIds?: string[] // Ngôn ngữ ưu tiên (['en', 'vi'])
//   endpoin: string // 192.168.1.100
//   port: number // 4840
//   protocol: string // opc.tcp:// or https:// or http:// or ws:// or wss://
//   userIdentity?: {
//     type: string //'userName' anonymous / userName / certificate
//     userName: string //'yourUsername'
//     password: string //'yourPassword'
//   }
//   createSession: {
//     sessionName?: string //"MyNodeSession",
//     requestedSessionTimeout?: number //120000, // 2 phút
//     clientNonce?: string //Buffer.from("abcd1234", "hex"),
//     clientCertificate: string // fs.readFileSync("./cert.pem"),
//     maxResponseMessageSize: number //800000,
//     localeIds: string // ['en', 'vi']
//   }
// }

// 1. Đo độ dài (Length)
// Hệ mét (SI): mm, cm, m, km
// Hệ Anh-Mỹ: inch, foot, yard, mile
// Đơn vị cổ: dặm Trung Quốc, lý, thước, tấc (Việt Nam)
// Đơn vị thiên văn: AU (đơn vị thiên văn), năm ánh sáng, parsec

// 2. Đo khối lượng (Mass)
// Hệ mét: mg, g, kg, tấn
// Hệ Anh-Mỹ: ounce (oz), pound (lb), stone, ton (tấn Mỹ)
// Đơn vị cổ: lạng, chỉ, cân (Việt Nam, Trung Quốc)

// 3. Đo thể tích (Volume)
// Hệ mét: ml, lít (L), m³
// Hệ Anh-Mỹ: gallon, pint, quart, fluid ounce
// Đơn vị cổ: đấu, thùng, hộc (Việt Nam)

// 4. Đo thời gian (Time)
// Giây, phút, giờ, ngày, tuần, tháng, năm
// Thập kỷ, thế kỷ, thiên niên kỷ
// Đơn vị nhỏ hơn: mili giây, micro giây

// 5. Đo nhiệt độ (Temperature)
// Độ Celsius (°C)
// Độ Fahrenheit (°F)
// Kelvin (K) - dùng trong khoa học

// 6. Đo diện tích (Area)
// Hệ mét: cm², m², km², hecta (ha)
// Hệ Anh-Mỹ: square inch, square foot, acre

// 7. Đo tốc độ (Speed)
// km/h, m/s, mph (dặm/giờ), knot (hải lý/giờ)

// 8. Đo áp suất (Pressure)
// Pascal (Pa), bar, atm (khí quyển), mmHg (milimet thủy ngân)

// 9. Đo năng lượng (Energy)
// Joule (J), calorie (cal), kWh (kilowatt giờ), BTU

// 10. Đo lưu lượng (Flow rate)
// m³/s, lít/phút, gallon/phút

// 10. Đo lưu lượng (Flow rate)
// m³/s, lít/phút, gallon/phút

// 11. Đo tần số (Frequency)
// Hertz (Hz), kHz, MHz

// 12. Đo góc (Angle)
// Độ (°), radian (rad), gradian

// 13. Đo lực (Force)
// Newton (N), pound-force (lbf), dyne

// 14. Đo công suất (Power)
// Watt (W), mã lực (HP)

// 15. Đo điện (Electricity)
// Volt (V), Ampere (A), Ohm (Ω), Watt (W)

// 16. Đo dữ liệu (Data)
// Bit, byte, KB, MB, GB, TB

// 17. Đo độ phóng xạ (Radioactivity)
// Becquerel (Bq), Curie (Ci)

// const dataCheck = {
//   0: {
//     note: 'Đo độ dài (Length)', // ghi chú
//     mm: {
//       name: 'mm', // tên đơn vị km /
//       handle: '*1',
//       symbol: 'mm',
//       note: '' // ghi chú
//     },
//     cm: {
//       name: 'cm', // tên đơn vị km /
//       handle: '*1',
//       symbol: 'cm',
//       note: '' // ghi chú
//     },
//     m: {
//       name: 'cm', // tên đơn vị km /
//       handle: '*1',
//       symbol: 'cm',
//       note: '' // ghi chú
//     },
//     km: {
//       name: 'cm', // tên đơn vị km /
//       handle: '*1',
//       symbol: 'cm',
//       note: '' // ghi chú
//     }
//   },
//   1: {
//     mg: {
//       name: 'mm', // tên đơn vị km /
//       handle: '*1',
//       symbol: 'mm',
//       note: '' // ghi chú
//     }
//   }
// }

interface Typeconnect {
  ip: string
  port: number
  protocol: string
}

interface TypePamram {
  OPCUAClient?: OPCUAClientOptions
  connect?: Typeconnect
  createSession?: UserIdentityInfo
  createSubscription2?: CreateSubscriptionRequestOptions
  monitorItems?: {
    itemsToMonitor?: ReadValueIdOptions[]
    requestedParameters?: MonitoringParametersOptions
    timestampsToReturn?: TimestampsToReturn
  }
}

interface LocationType {
  name: string
}

export interface DeviceType {
  _id?: ObjectId
  //inforDevice?: ObjectId
  location?: {
    // Vị trí lắp thiết bị giám sát
    name: string
    children?: Array<LocationType>
  }
  defaultSetting?: ObjectId // cài đặc mặc định của hãng bỏ vào là chạy
  name?: string // tên thiết bị
  codeId?: ObjectId // Mã thiết bị ví dụ exw1
  productId?: string // không trùng nhau cho các thiết bị\
  img?: string //anh thiết bị
  company?: ObjectId // SMC | CKD // thiết bị của hãng nào
  catalogDevice?: ObjectId
  protocol?: string // OPC-UA or TCP/IP or Modbus RTU or Modbus TCP
  setting?: TypePamram
  mapping?: Array<any> // tới các data cần mapping
  mappingI?: Array<any> // tới các data cần mapping
  mappingO?: Array<any> // tới các data cần mapping
  //mapping?: Array<MappingIOType>
  //machine?: ObjectId
  dataDevice?: Array<ObjectId>
  bridge?: Array<{
    // chuyển đổng thành các giao thức khác
    host?: string
    id?: string
    username?: string
    cycle?: number
    port?: number
    protocol?: string
    topic?: string
    name: 'mqtt' | 'opcua' | 'tcp' | 'modbus' | 'other'
  }>
  cycle?: {
    saveDb?: number // lưu vào db
    main?: number // cập nhật dữ liệu của giao thức đơn vị là giây của OPC-UA
  }
  areaId?: ObjectId
  rootId?: ObjectId
  adminId?: ObjectId
  userId: ObjectId // user sever
  createdAt: Date
  updatedAt: Date
  createdBy?: ObjectId
  updatedBy?: ObjectId
}

let deviceCollection: Collection<DeviceType>

export const deviceModel = async (): Promise<Collection<DeviceType>> => {
  if (!deviceCollection) {
    const db = getDB()
    deviceCollection = db.collection<DeviceType>('device')
  }
  return deviceCollection
}
