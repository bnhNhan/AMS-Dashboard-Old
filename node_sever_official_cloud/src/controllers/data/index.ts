import { dataModel } from '@/models/data'
import { deviceModel } from '@/models/device'

import { ObjectId } from 'mongodb'

const resolversData = {
  Mutation: {
    addData: async (_: any, args: { data: any; deviceId: string }) => {
      try {
        const collectionData = await dataModel()
        const collectionDevice = await deviceModel()
        const device = await collectionDevice.findOne({ _id: new ObjectId(args.deviceId) })
        if (!device) {
          return {
            code: 400,
            message: 'Device not found',
            data: null
          }
        }
        //console.log('args.data =>>>>', args.data.timestamp)
        const result = await collectionData.insertOne({
          _id: new ObjectId(),
          deviceMeta: new ObjectId(args.deviceId),
          ...args.data,
          timestamp: new Date(args.data.timestamp)
        })
        // const today = new Date()
        // today.setHours(0, 0, 0, 0)
        // const tomorrow = new Date(today)
        // tomorrow.setDate(today.getDate() + 1)

        // const result = await collectionData.updateOne(
        //   { dataDeviceId: new ObjectId(args.deviceId), createdAt: { $gte: today, $lt: tomorrow } },
        //   {
        //     $setOnInsert: {
        //       _id: new ObjectId(),
        //       dataDeviceId: new ObjectId(args.deviceId)
        //       //data: args.data, // ✅ tạo mới luôn cả mảng
        //     },
        //     $currentDate: {
        //       updatedAt: true,
        //       createdAt: true
        //     },
        //     // Nếu document tồn tại → push data mới
        //     $push: {
        //       data: { $each: args.data }
        //     }
        //   },
        //   { upsert: true }
        // )
        if (result.acknowledged) {
          return {
            code: 200,
            message: 'successfully',
            data: result
          }
        } else {
          return {
            code: 400,
            message: 'Data already exists',
            data: result
          }
        }
      } catch (error) {
        return {
          code: 500,
          message: 'Internal server error',
          data: null
        }
      }
    }
  }
}
export default resolversData
