import { getDB } from '../../config/mongodb/conection'

import { ObjectId, Collection } from 'mongodb'

export interface companyType {
  _id: ObjectId
  name: string
  nation: string // VN | SIG
  zip: string
  children?: ObjectId[]
  createdAt: Date
  updatedAt: Date
}

let companyCollection: Collection<companyType> | null = null

export const companyModel = async (): Promise<Collection<companyType>> => {
  if (!companyCollection) {
    const db = getDB()
    companyCollection = db.collection<companyType>('company')
  }
  return companyCollection
}
