import { viewModel } from '@/models/view'
import { ObjectId } from 'mongodb'

const resolversView = {
  Query: {
    getViewById: async (_: any, args: { _id: string }) => {
      try {
        const viewCollection = await viewModel()

        const view = await viewCollection
          .aggregate([
            { $match: { _id: new ObjectId(args._id) } },
            {
              $lookup: {
                from: 'widget', // collection chứa widget/data
                localField: 'view.left',
                foreignField: '_id',
                as: 'leftData' // <-- phải đưa ra field riêng
              }
            },
            // Gán lại vào view.left
            {
              $set: {
                'view.left': '$leftData'
              }
            },
            // Xóa field tạm nếu muốn
            {
              $unset: 'leftData'
            }
          ])
          .toArray()

        console.log('view', view)
        if (view) {
          return {
            message: 'Successful',
            code: 200,
            data: view
          }
        } else {
          return {
            message: 'View not found',
            code: 404,
            data: null
          }
        }
      } catch (err) {
        return {
          message: 'Error getting view',
          code: 500,
          data: null
        }
      }
    }
  }
}

export default resolversView
