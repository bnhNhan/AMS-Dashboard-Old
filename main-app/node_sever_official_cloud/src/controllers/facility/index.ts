import { facilityModel, FacilityType } from '@/models/facility'
import { ObjectId } from 'mongodb'

const resolversFacility = {
  Query: {
    getOneFacilityByAdminId: async (_: any, args: { adminId: string }) => {
      try {
        const collectionFacility = await facilityModel()
        const facilities = await collectionFacility.findOne({ adminId: new ObjectId(args.adminId) })
        //console.log('args', facilities)
        if (!facilities) {
          return {
            message: 'No facilities found',
            data: null,
            code: 404
          }
        }
        return {
          message: 'Successful',
          code: 200,
          data: facilities
        }
      } catch (error) {
        console.error('Error getting all facilities:', error)
        return {
          message: 'Error getting all facilities',
          data: null,
          code: 500
        }
      }
    }
  }
}

export default resolversFacility
