import { facilityModel } from '@/models/facility'
import { ObjectId } from 'mongodb'

const resolversUnit = {
  Query: {
    // getAllUnit: async (_: any, args: { _id: string }) => {
    //   try {
    //     const collectionUnit = await unitModel()
    //   } catch (error) {
    //     console.error('Error creating unit:', error)
    //     return {
    //       message: 'Error creating unit',
    //       data: null,
    //       code: 500
    //     }
    //   }
    // }
  },
  Mutation: {
    addOneUnit: async (
      _: any,
      args: {
        _id: string
        name: any
        description: any
        category: string
        base: string
        units: any
        // rootId: string
        // adminId: string
      }
    ) => {
      try {
        const collectionFacility = await facilityModel()
        const checkFacility = await collectionFacility.findOne({
          _id: new ObjectId(args._id)
        })
        if (!checkFacility) {
          return {
            message: 'Facility not found',
            data: null,
            code: 404
          }
        }
        const { _id, ...dataNew } = args
        const result = await collectionFacility.updateOne(
          { _id: new ObjectId(args._id), 'unit.category': { $ne: args.category } },
          { $addToSet: { unit: dataNew } }
        )
        if (!result.modifiedCount) {
          return {
            message: 'Unit created failed',
            data: null,
            code: 500
          }
        }
        return {
          message: 'Unit created successfully',
          data: result,
          code: 200
        }
      } catch (error) {
        console.error('Error creating unit:', error)
        return {
          message: 'Error creating unit',
          data: null,
          code: 500
        }
      }
    },
    deleteOneUnit: async (_: any, args: { _id: string; category: string }) => {
      try {
        const collectionFacility = await facilityModel()
        const result = await collectionFacility.updateOne(
          { _id: new ObjectId(args._id) },
          { $pull: { unit: { category: args.category } } }
        )
        if (!result.modifiedCount) {
          return {
            message: 'Unit deleted failed',
            data: null,
            code: 500
          }
        }
        return {
          message: 'Unit deleted successfully',
          data: result,
          code: 200
        }
      } catch (error) {
        console.error('Error deleting unit:', error)
        return {
          message: 'Error deleting unit',
          data: null,
          code: 500
        }
      }
    },
    addChildUnit: async (_: any, args: { _id: string; units: any; category: string }) => {
      try {
        const collectionFacility = await facilityModel()
        const result = await collectionFacility.updateOne(
          { _id: new ObjectId(args._id) },
          {
            $addToSet: { 'unit.$[u].units': { $each: args.units } } // thêm nhiều unit một lần
          },
          {
            arrayFilters: [
              {
                'u.category': args.category,
                'u.units.key': { $nin: args.units.map((u: any) => u.key) } // chỉ thêm nếu chưa có trong danh sách
              }
            ]
          }
        )

        if (!result.modifiedCount) {
          return {
            message: 'Child unit added failed',
            data: null,
            code: 500
          }
        }
        return {
          message: 'Child unit added successfully',
          data: result,
          code: 200
        }
      } catch (error) {
        console.error('Error adding child unit:', error)
        return {
          message: 'Error adding child unit',
          data: null,
          code: 500
        }
      }
    },
    deleteOneChildUnit: async (_: any, args: { _id: string; units: any; category: string }) => {
      try {
        const collectionFacility = await facilityModel()
        const result = await collectionFacility.updateOne(
          { _id: new ObjectId(args._id) },
          { $pull: { 'unit.$[u].units': { key: args.units.key } } }, //
          {
            arrayFilters: [{ 'u.category': args.category }] // điều kiện loch phụ
          }
        )
        if (!result.modifiedCount) {
          return {
            message: 'Child unit deleted failed',
            data: null,
            code: 500
          }
        }
        return {
          message: 'Child unit deleted successfully',
          data: result,
          code: 200
        }
      } catch (error) {
        console.error('Error deleting child unit:', error)
        return {
          message: 'Error deleting child unit',
          data: null,
          code: 500
        }
      }
    }
  }
}

export default resolversUnit
