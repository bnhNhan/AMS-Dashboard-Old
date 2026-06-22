import { Collection, ObjectId } from 'mongodb'
import { LanguageType } from '../utilities/language-type'

import { getDB } from '@/config/mongodb/conection'
//import { UnitType } from './unit/index'

interface LanguageNewType {
  label?: string // English
  value: string // en
}

interface EnergyType {
  name: LanguageType
  index: number
}

export interface FacilityType {
  _id: ObjectId
  name?: string // Ten
  type?: 'root' | 'admin' // để chia ngôn ngữ cho nhà máy trên các quốc gia khác nhau
  description?: string // mô tả
  language?: Array<LanguageNewType>
  unit?: Array<any>
  energy?: Array<EnergyType>
  alert?: Array<any>
  rootId?: ObjectId
  adminId?: ObjectId
  createdAt: Date
  updatedAt: Date
  createdBy?: ObjectId
  updatedBy?: ObjectId
}

let facilityModelsCollection: Collection<FacilityType>

export const facilityModel = async (): Promise<Collection<FacilityType>> => {
  if (!facilityModelsCollection) {
    const db = getDB()
    facilityModelsCollection = db.collection<FacilityType>('facility')
  }
  return facilityModelsCollection
}
