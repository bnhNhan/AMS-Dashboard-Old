import { Collection, ObjectId } from 'mongodb'

import { getDB } from '../../config/mongodb/conection'

export interface widgetType {
  _id: ObjectId
  adminId: ObjectId
  rootId: ObjectId
  viewId: ObjectId
  subname: any
  name: any
  img: string
  detail: any
  data: any
  dataDeviceId: ObjectId
  deviceId: ObjectId
  index?: number
  createdAt?: Date
  updatedAt?: Date
  createdBy?: ObjectId
  updatedBy?: ObjectId
}

let widgetCollection: Collection<widgetType> | null = null

export const widgetModel = async (): Promise<Collection<widgetType>> => {
  if (!widgetCollection) {
    const db = await getDB()
    widgetCollection = db.collection<widgetType>('widget')
  }
  return widgetCollection
}
