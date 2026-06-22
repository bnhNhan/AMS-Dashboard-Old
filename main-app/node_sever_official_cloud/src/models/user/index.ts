// src/models/user.ts
import { Collection, ObjectId } from 'mongodb'
import { getDB } from '../../config/mongodb/conection'
import LanguageType from '../utilities'

// Định nghĩa giao diện User
export interface userType {
  _id: ObjectId // _id là trường tự động được MongoDB tạo, kiểu dữ liệu ObjectId
  version?: string // string theo phiên bản sử dụng phần mền 1.0.0
  username: string // Có thể là gmail or sđt
  password: string
  type?: string // Kiểu cho user cá nhân / công nghiêp "industry" / nông nghiệp
  side: 'user' | 'server' | 'root' | 'admin' | 'client' // client or server or root or admin
  rule?: ObjectId // các quyền của user
  facility?: ObjectId | any // các tài nguyên của user
  children?: ObjectId[] // các user con của user
  rootId?: ObjectId // user hãng chính
  adminId?: ObjectId // user cho từng workshop
  source?: {
    user?: {
      total: number
      use: number
    }
    device?: {
      total: number
      use: number
    }
    tagData?: {
      total: number
      use: number
    }
    tagView?: {
      total: number
      use: number
    }
  }
  level: number // cấp bật lòng sâu của user
  sourceArea?: Array<ObjectId>
  sourceDevice?: Array<ObjectId>
  createdAt: Date
  updatedAt: Date
  createdBy?: ObjectId
  updatedBy?: ObjectId
  //parentId: ObjectId | string | null // id của user cha
  //name: string
  //type: string // root , admin , user
  //lever: number // 0: user, 1: admin, 2: super admin
  //phone: number
  //lastName: string
  //firstName: string
  //middleName: string
  //rule: ObjectId
  //template: ObjectId
  //parents: ObjectId[] // User Cha or Con
  //department: ObjectId
  //resources: ObjectId[] // Các tài nguyên có thể truy cập
  //nameApp: Object // logo 3 logo /
}

export interface userRuleType {
  _id: ObjectId
  name: string // tên của chức năng
  description: string // mô tả tính năng gợi nhớ
  type: 'root' | 'admin' | 'user'
  rootId?: ObjectId
  adminId?: ObjectId
  userId?: ObjectId[]
  read: boolean // đọc dữ liệu từ thiết bị
  write: boolean // ghi dữ liệu vào thiết bị
  delete: boolean // xoá thiết bị
  add: boolean // thêm thiết bị
  edit: boolean // chỉnh sửa thiết bị
  permissions?: Array<any>
  createdAt: Date
  updatedAt: Date
  createdBy?: ObjectId
  updatedBy?: ObjectId
}

interface LanguageNewType {
  label: string // English
  value: string // en
}

export interface FacilityType {
  _id: ObjectId
  // Ngôn ngữ
  language?: Array<LanguageNewType>
  // Đơn vị tính
  unit?: {
    mpa: Array<{
      label: LanguageType // Pressure
      handle: string // * 1000
      symbol: string // %
    }>
    m3: Array<{
      label: LanguageType // Volume
      handle: string // * 1000
      symbol: string // %
    }>
    oc: Array<{
      label: LanguageType // Temperature
      handle: string // * 1.8 + 32
      symbol: string // C or F
    }>
    m3h: Array<{
      label: LanguageType // Volume
      handle: string // * 1000
      symbol: string // %
    }>
    h: Array<{
      label: LanguageType // Time
      handle: string // * 1000
      symbol: string // %
    }>
  }
  // loại năng lương
  energy?: Array<string> // Air or Water or Electricity
  rootId?: ObjectId
  adminId?: ObjectId
  //userId?: ObjectId[]
  createdAt: Date
  updatedAt: Date
  createdBy?: ObjectId
  updatedBy?: ObjectId
}

let userModelsCollection: Collection<userType>

export const userModel = async (): Promise<Collection<userType>> => {
  if (!userModelsCollection) {
    const db = getDB()
    userModelsCollection = db.collection<userType>('user')
  }
  return userModelsCollection
}

let userRoleCollection: Collection<userRuleType>

export const userRuleModel = async (): Promise<Collection<userRuleType>> => {
  if (!userRoleCollection) {
    const db = await getDB()
    userRoleCollection = db.collection<userRuleType>('rule')
  }
  return userRoleCollection
}

let facilityCollection: Collection<FacilityType>

export const facilityModel = async (): Promise<Collection<FacilityType>> => {
  if (!facilityCollection) {
    const db = await getDB()
    facilityCollection = db.collection<FacilityType>('facility')
  }
  return facilityCollection
}

// let unitCollection: Collection<UnitType>

// export const unitModel = async (): Promise<Collection<UnitType>> => {
//   if (!unitCollection) {
//     const db = await getDB()
//     unitCollection = db.collection<UnitType>('unit')
//   }
//   return unitCollection
// }

// // Khởi tạo collections khi load module
// const collections: {
//   user?: Collection<userModels>
//   userRule?: Collection<userRule>
// } = {}

// const initializeCollections = async () => {
//   if (!collections.user || !collections.userRule) {
//     const db = await getDB()
//     collections.user = db.collection<userModels>('user')
//     collections.userRule = db.collection<userRule>('userRule')
//   }
// }

// // Khởi tạo ngay khi import
// initializeCollections().catch(console.error)

// export const userModel = () => {
//   if (!collections.user) throw new Error('Collections not initialized')
//   return collections.user
// }

// export const userRuleModel = () => {
//   if (!collections.userRule) throw new Error('Collections not initialized')
//   return collections.userRule
// }
