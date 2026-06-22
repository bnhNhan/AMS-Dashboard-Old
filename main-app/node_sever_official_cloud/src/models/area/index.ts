import { Collection, ObjectId } from 'mongodb'

import { getDB } from '../../config/mongodb/conection'
//import LanguageType from '../utilities'

// Chip
// export interface action {
//   color: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'
//   size: 'medium' | 'small'
//   variant: 'filled' | 'outlined'
//   label: string // tên của chip <Chip label="primary" color="primary" />
// }

export interface areaType {
  _id: ObjectId
  //////////////////////////////////////
  kind?: 'header' | 'divider' | 'page'
  view?: ObjectId // Để hiển thị view show lên giao diện
  kindId: ObjectId // để lấy id của con thêm vào cha push vào field children
  title: any // title: 'Page', Zone || workshop
  subName?: any
  describe?: any
  segment: string // segment: 'page',
  icon: number // hiển thị icon gì
  action?: {
    type?: number // Kiểu action chip
    label?: string // 3 số lượng phần tử con
    color?: string // "primary"
    size?: string
    variant?: string // "small"
  }
  //
  children?: ObjectId[]
  device?: ObjectId[] // data của thiết bị
  dataMachine?: ObjectId[] // data của người dùng show data
  pattern?: string
  //action?: action
  //action?: Record<string, any>
  /////////////////////////////////////
  index: number
  level: number
  userId?: ObjectId
  rootId: ObjectId
  adminId: ObjectId
  viewId?: ObjectId
  createdAt?: Date
  updatedAt?: Date
  createdBy?: ObjectId
  updatedBy?: ObjectId
  //type: string // root | normal
  //parentId: string | ObjectId | null
  //sharedWith: sharedWith[],
  // Người phụ trách để liên hệ
}

// interface sharedWith {
//   userId: string | ObjectId
//   permission: permission
// }

//type permission = ['admin', 'write', 'read', 'ctr', 'delete']

//let areaCollection: Collection<areaType> | null = null

/// old
// interface AreaTypeCollection {
//   0: Collection<areaType> | null
//   1: Collection<areaType> | null
//   2: Collection<areaType> | null
//   3: Collection<areaType> | null
//   4: Collection<areaType> | null
//   5: Collection<areaType> | null
// }

// const areaCollection: AreaTypeCollection = {
//   0: null,
//   1: null,
//   2: null,
//   3: null,
//   4: null,
//   5: null
// }

// export const areaModel = async (): Promise<AreaTypeCollection> => {
//   if (!areaCollection[0]) {
//     const db = await getDB()
//     //areaCollection = db.collection<areaType>('area')
//     areaCollection[0] = db.collection<areaType>('area_0')
//     areaCollection[1] = db.collection<areaType>('area_1')
//     areaCollection[2] = db.collection<areaType>('area_2')
//     areaCollection[3] = db.collection<areaType>('area_3')
//     areaCollection[4] = db.collection<areaType>('area_4')
//     areaCollection[5] = db.collection<areaType>('area_5')
//   }
//   return areaCollection
// }
// old

let areaCollection: Collection<areaType> | null = null

export const areaModel = async (): Promise<Collection<areaType>> => {
  if (!areaCollection) {
    const db = await getDB()
    areaCollection = db.collection<areaType>('area')
  }
  return areaCollection
}
