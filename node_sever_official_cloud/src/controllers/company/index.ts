import { ObjectId } from 'mongodb'
import { companyModel, companyType } from '../../models/company'

const reresolversCompany = {
  Query: {},
  Mutation: {
    createCompany: async (_: any, args: companyType) => {
      try {
        const collectionCompany = await companyModel()
        const checkConpany = await collectionCompany.findOne({
          name: args.name
        })
        if (checkConpany) {
          return {
            message: 'Company already exists',
            data: null,
            code: 400
          }
        }
        const companyNew = {
          ...args,
          _id: new ObjectId(),
          createdAt: new Date(),
          updatedAt: new Date()
        }
        const resule = await collectionCompany.insertOne(companyNew)
        if (!resule.acknowledged) {
          return {
            message: 'Company created failed',
            data: null,
            code: 500
          }
        } else {
          return {
            message: 'Area created successfully',
            data: companyNew,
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
export default reresolversCompany
