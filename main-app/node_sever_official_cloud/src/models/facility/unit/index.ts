// import { getDB } from '@/config/mongodb/conection'
// import { Collection, ObjectId } from 'mongodb'

// export interface UnitType {
//   _id: ObjectId
//   name?: string
//   description?: string
//   value?: any
//   rootId?: ObjectId
//   adminId?: ObjectId
//   createdAt: Date
//   updatedAt: Date
//   createdBy?: ObjectId
//   updatedBy?: ObjectId
// }

// let unitModelsCollection: Collection<UnitType>

// export const unitModel = async (): Promise<Collection<UnitType>> => {
//   if (!unitModelsCollection) {
//     const db = getDB()
//     unitModelsCollection = db.collection<UnitType>('unit')
//   }
//   return unitModelsCollection
// }
