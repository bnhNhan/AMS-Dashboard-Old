import { getDB } from '@/config/mongodb/conection'
import { Collection, ObjectId } from 'mongodb'

import LanguageType from '../utilities'

interface WarningType {
  handle: string // cách tính toán cảnh báo ngưỡng để cảnh báo
  name: LanguageType
  active: Array<{
    // loại cảnh báo alert gmail sms telegram
    name: string // gmail sms telegram
    //style: {} kiểu cảnh báo
    default: boolean // nếu mặc đinh sẽ lấy thông tin ở trên để cảnh báo
  }>
  delay?: number // thời gian delay cảnh báo
  number?: number // số lần cảnh báo
  affter?: number // thời gian sau khi cảnh báo
  style?: {
    variant: string
    severity: string
    // cơn bản sau này thêm sau
    afterClose?: number
  }
  log?: boolean // có ghi log cảnh báo hay không
  severity: string // low medium high critical mức độ quang trong của cảnh báo
  type: string // Loại cảnh báo Loại cảnh báo (High, Low, Error, Disconnect...)
  clearedAt: number // thời gian đóng cảnh báo tính bằng giây
  // Sau này tạo thêm mã warning để dễ lọc
}

interface DataDeviceType {
  _id?: ObjectId
  subname?: any // tên phụ của thiết bị
  name?: any // tên thiết bị
  describe?: any // mô tả
  saveDb?: boolean // có lưu vào database hay không
  img?: string // hinh ảnh chính của thiết bị
  index?: number // thứ tự hiển thị thiết bị
  mappingI: Array<any>
  activeLog?: boolean // có lưu log hay không
  log?: ObjectId // id của log
  //mappingO?: {} // data output
  seriMachine?: ObjectId // mã máy để so sánh các mấy giống nhau
  areaId?: ObjectId // id của khu vực
  deviceId?: ObjectId // id của thiết bị
  userId?: ObjectId // id của người dùng
  adminId?: ObjectId // id của admin
  rootId?: ObjectId
  detail?: any // chi tiết của thiết bị
  view: any
  createdAt: Date
  updatedAt: Date
  createdBy?: ObjectId
  updatedBy?: ObjectId
}

let dataDeviceCollection: Collection<DataDeviceType>

export const dataDeviceModel = async (): Promise<Collection<DataDeviceType>> => {
  if (!dataDeviceCollection) {
    const db = await getDB()
    dataDeviceCollection = db.collection<DataDeviceType>('data_device')
  }
  return dataDeviceCollection
}
