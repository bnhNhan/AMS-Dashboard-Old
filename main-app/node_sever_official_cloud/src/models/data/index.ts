import { getDB } from '@/config/mongodb/conection'
import { Collection, ObjectId } from 'mongodb'

interface DataType {
  _id: ObjectId
  timestamp: Date
  deviceMeta: ObjectId
  //data: Array<Record<string, any>> // dữ liệu đầu vào
  //createdAt: Date
  //updatedAt: Date
}

let dataCollection: Collection<any>

export const dataModel = async (): Promise<Collection<any>> => {
  if (!dataCollection) {
    const db = getDB()
    dataCollection = db.collection<any>('data')
  }
  return dataCollection
}
