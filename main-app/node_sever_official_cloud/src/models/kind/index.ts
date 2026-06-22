import { Collection, ObjectId } from 'mongodb'

import { getDB } from '../../config/mongodb/conection'
import LanguageType from '../utilities'

export interface kindType {
  _id: ObjectId
  index: number
  kind: 'header' | 'divider' | 'page'
  title: LanguageType // tên thành phần
  children?: ObjectId[]
  rootId: ObjectId
  adminId: ObjectId
  userId?: ObjectId[] // thêm user có quyền vào vào
  createdAt: Date
  updatedAt: Date
  createdBy?: ObjectId
  updatedBy?: ObjectId
}

// interface sharedWith {
//   userId: string | ObjectId
//   permission: permission
// }

//type permission = ['admin', 'write', 'read', 'ctr', 'delete']

let kindCollection: Collection<kindType> | null = null

export const kindModel = async (): Promise<Collection<kindType>> => {
  if (!kindCollection) {
    const db = await getDB()
    kindCollection = db.collection<kindType>('kind')
  }
  return kindCollection
}
