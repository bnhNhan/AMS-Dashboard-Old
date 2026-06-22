import { ObjectId } from 'mongodb'

import { productionModel, productionType } from '../../models/production'
import { companyModel } from '../../models/company'

const reresolversProduction = {
  Query: {},
  Mutation: {
    createProduction: async (_: any, args: productionType) => {
      try {
        const collectionProduction = await productionModel()
        const checkProduction = await collectionProduction.findOne({
          name: args.name,
          code: args.code,
          companyId: new ObjectId(args.companyId)
        })
        if (checkProduction) {
          return {
            message: 'Production already exists',
            data: null,
            code: 400
          }
        }
        const productionNew = {
          ...args,
          companyId: new ObjectId(args.companyId),
          _id: new ObjectId(),
          createdAt: new Date(),
          updatedAt: new Date()
        }
        const resule = await collectionProduction.insertOne(productionNew)
        if (!resule.acknowledged) {
          return {
            message: 'Production created failed',
            data: null,
            code: 500
          }
        } else {
          const collectionCompany = await companyModel()
          await collectionCompany.updateOne(
            {
              _id: new ObjectId(args.companyId)
            },
            {
              $addToSet: {
                children: resule.insertedId
              }
            }
          )
          return {
            message: 'Production created successfully',
            data: productionNew,
            code: 200
          }
        }
      } catch (error) {
        console.error('Error creating area:', error)
        return {
          message: 'Error creating area',
          data: null,
          code: 500
        }
      }
    }
  }
}
export default reresolversProduction
