import { ObjectId } from 'mongodb'

import { kindModel, kindType } from '../../models/kind'

const resolversKind = {
  Query: {
    getAllArea: async (_: any, args: { adminUserId: string }) => {
      try {
        const collectionKind = await kindModel()
        const dataArea = await collectionKind
          .aggregate([
            {
              $match: {
                adminUserId: new ObjectId(args.adminUserId)
              }
            },
            // Level 2: Population bài viết của user
            {
              $lookup: {
                // from: 'area',
                // localField: '_id',
                // foreignField: 'parentId'
                from: 'kind',
                localField: 'children',
                foreignField: '_id',
                as: 'children'
              }
            },
            {
              $unwind: {
                path: '$children',
                preserveNullAndEmptyArrays: true // giữ lại các document không có rootUser
              }
            }
            // {
            //   $graphLookup: {
            //     from: 'area',
            //     startWith: '$parentId',
            //     connectFromField: 'parentId',
            //     connectToField: '_id',
            //     as: 'children',
            //     maxDepth: 10,
            //     depthField: 'level'
            //   }
            // }
          ])
          .toArray()

        // const dataArea = await collectionAre
        //   .find({
        //     rootUserId: new ObjectId(args.rootUserId)
        //   })
        //   .toArray()
        console.log('dataArea', dataArea)

        if (dataArea) {
          return {
            message: 'Successful',
            code: 200,
            data: dataArea
          }
        } else {
          return {
            message: 'Get area failure',
            code: 401,
            data: null
          }
        }
      } catch (err) {
        return {
          message: 'Error creating area',
          data: err,
          code: 500
        }
      }
    }
  },
  Mutation: {
    createKind: async (_: any, args: kindType) => {
      try {
        const collectionKind = await kindModel()
        const checkKind = await collectionKind.findOne({
          adminId: new ObjectId(args.adminId),
          'title.en': args.title?.en
          //$or: [{ title: args.title }, { index: args.index }]
        })
        //console.log('args.title.en', checkKind)
        if (checkKind) {
          return {
            message: 'Kind already exists',
            data: null,
            code: 400
          }
        }
        const kindNew = {
          ...args,
          _id: new ObjectId(),
          createdAt: new Date(),
          updatedAt: new Date()
        }
        const area = await collectionKind.insertOne(kindNew)
        if (!area.acknowledged) {
          return {
            message: 'Area created failed',
            data: null,
            code: 500
          }
        }
        return {
          message: 'Area created successfully',
          data: kindNew,
          code: 200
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

export default resolversKind
