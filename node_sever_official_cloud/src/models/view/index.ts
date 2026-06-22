import { Collection, ObjectId } from 'mongodb'

import { getDB } from '../../config/mongodb/conection'

export interface viewType {
  _id: ObjectId
  rootId: ObjectId
  adminId: ObjectId
  lineChart: any
  createdAt?: Date
  updatedAt?: Date
  createdBy?: ObjectId
  updatedBy?: ObjectId
}

let viewCollection: Collection<viewType> | null = null

export const viewModel = async (): Promise<Collection<viewType>> => {
  if (!viewCollection) {
    const db = await getDB()
    viewCollection = db.collection<viewType>('view')
  }
  return viewCollection
}
