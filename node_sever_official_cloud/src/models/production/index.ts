import { getDB } from '../../config/mongodb/conection'
import { Collection, ObjectId } from 'mongodb'

interface childrenType {
  name: string
  code: string
  image?: string
  children?: childrenType
}

export interface productionType {
  _id: ObjectId
  name: string
  code: string
  image?: string
  children?: Array<childrenType>
  companyId: ObjectId
  createdAt: Date
  updatedAt: Date
}

let productionCollection: Collection<productionType> | null = null

export const productionModel = async (): Promise<Collection<productionType>> => {
  if (!productionCollection) {
    const db = await getDB()
    productionCollection = db.collection<productionType>('production')
  }
  return productionCollection
}
