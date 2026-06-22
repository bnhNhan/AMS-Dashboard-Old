import { ObjectId } from 'mongodb'

import { areaType, areaModel } from '../../models/area'
import { viewModel } from '../../models/view'

import { GraphQLJSON } from 'graphql-type-json'

function sortRecursive(items: any): any[] {
  if (!Array.isArray(items)) return []

  // Bước 1: Sắp xếp theo index, null về cuối
  items.sort((a, b) => {
    const indexA = a.index ?? Number.MAX_SAFE_INTEGER
    const indexB = b.index ?? Number.MAX_SAFE_INTEGER
    return indexA - indexB
  })

  return items
    .map((item) => {
      // const newItem = { ...item }

      // // Bước 2: title = title.en nếu có
      // if (newItem.title && typeof newItem.title.en === 'string') {
      //   newItem.title = newItem.title.en
      // }

      // Bước 3: Đệ quy xử lý children
      if (Array.isArray(item.children)) {
        const sortedChildren = sortRecursive(item.children)

        // Nếu children có phần tử sau khi sort thì giữ lại, ngược lại xóa hẳn
        if (sortedChildren.length > 0) {
          item.children = sortedChildren
          //item.segment = 'home/area/' + item._id
        } else {
          delete item.children
          if (item?.kind == 'header') {
            //item.segment = 'home/area/' + item._id
          } else {
            item.segment = 'home/area/' + item._id
          }
        }
      }

      return item
    })
    .filter((item) => {
      // Bước 4: Loại bỏ node nếu không có key nào khác ngoài children đã bị xóa hoặc rỗng
      const keysWithoutChildren = Object.keys(item).filter((k) => k !== 'children')
      return keysWithoutChildren.length > 0
    })
}

const resolversArea = {
  JSON: GraphQLJSON,
  Query: {
    getAllAreaByIdAndRootId: async (_: any, args: { adminId: string; rootId: number }, context: { locale: string }) => {
      try {
        //console.log('dataArea', args)
        const collectionArea = await areaModel()
        const dataArea = await collectionArea
          .aggregate([
            {
              $match: {
                adminId: new ObjectId(args.adminId),
                rootId: new ObjectId(args.rootId)
                //type: 'root'
              }
            }
          ])
          .toArray()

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
    },
    getSideBar: async (_: any, args: { adminId: string }, context: { locale: string }) => {
      try {
        const collectionKind = await areaModel()

        //console.log('context', context.locale)
        //let en = 'en'

        // const kindResultNew = await collectionKind
        //   .aggregate([
        //     { $match: { adminId: new ObjectId(args.adminId), level: 0 } },
        //     // Populate cấp 0
        //     {
        //       $lookup: {
        //         from: 'area',
        //         localField: 'children',
        //         foreignField: '_id',
        //         as: 'children'
        //       }
        //     },
        //     // Bước 3: Sắp xếp cấp 1 trước khi unwind
        //     { $unwind: { path: '$children', preserveNullAndEmptyArrays: true } },
        //     // Tùy chọn: loại bỏ các field không cần
        //     {
        //       $project: {
        //         _id: 1,
        //         icon: 1,
        //         index: 1,
        //         level: 1,
        //         kind: 1,
        //         // chỉ lấy giá trị tiếng Anh
        //         title: `$title.${en}`,
        //         // nếu bạn cũng muốn children.title.en thì xử lý riêng
        //         children: {
        //           _id: 1,
        //           icon: 1,
        //           index: 1,
        //           level: 1,
        //           title: `$children.title.${en}`
        //         }
        //       }
        //     }
        //   ])
        //   .toArray()

        // console.log('kindResultNew', kindResultNew)

        const kindResult = await collectionKind
          .aggregate([
            {
              $match: {
                adminId: new ObjectId(args.adminId),
                level: 0
              }
            },
            // Sắp xếp root-level theo index
            {
              $sort: { index: 1 }
            },
            {
              $graphLookup: {
                from: 'area',
                startWith: { $ifNull: ['$children', []] }, // nếu null thì thay bằng []
                connectFromField: 'children',
                connectToField: '_id',
                as: 'flatChildren', // kết quả phẳng
                maxDepth: 5,
                depthField: 'depth'
              }
            },
            {
              // chỉ lấy các trường cần thiết
              $project: {
                _id: 1,
                kind: 1,
                title: `$title.${context.locale}`,
                subName: `$subName.${context.locale}`,
                describe: `$describe.${context.locale}`,
                segment: {
                  $cond: [
                    { $or: [{ $eq: ['$children', []] }, { $not: ['$children'] }] },
                    { $concat: ['home/area/', { $toString: '$_id' }] },
                    '$$REMOVE' // nếu có children thì bỏ luôn field segment
                  ]
                },
                children: 1,
                level: 1,
                index: 1,
                icon: 1,
                viewId: 1,
                flatChildren: {
                  $sortArray: {
                    input: {
                      $map: {
                        input: '$flatChildren',
                        as: 'child',
                        in: {
                          _id: '$$child._id',
                          kind: '$$child.kind',
                          title: `$$child.title.${context.locale}`,
                          subName: `$$child.subName.${context.locale}`,
                          describe: `$$child.describe.${context.locale}`,
                          children: '$$child.children',
                          level: '$$child.level',
                          index: '$$child.index',
                          icon: '$$child.icon',
                          segment: {
                            $cond: [
                              { $or: [{ $eq: ['$$child.children', []] }, { $not: ['$$child.children'] }] },
                              { $concat: ['home/area/', { $toString: '$$child._id' }] },
                              '$$REMOVE'
                            ]
                          },
                          viewId: '$$child.viewId'
                        }
                      }
                    },
                    sortBy: { index: 1 } // sắp xếp tăng dần theo index
                  }
                }
              }
            }
          ])
          .toArray()

        // const data = [
        //   {
        //     _id: '68cbc309840349967b984267',
        //     icon: null,
        //     index: 0,
        //     level: 3,
        //     children: ['68cbc30f840349967b984268'],
        //     title: '1',
        //     segment: 'home/area/68cbc2f1840349967b984264'
        //   },
        //   {
        //     _id: '68cbc2fc840349967b984265',
        //     icon: null,
        //     index: 0,
        //     level: 1,
        //     children: ['68cbc303840349967b984266'],
        //     title: '1',
        //     segment: 'home/area/68cbc2f1840349967b984264'
        //   },
        //   {
        //     _id: '68cbc30f840349967b984268',
        //     icon: null,
        //     index: 0,
        //     level: 4,
        //     title: '1',
        //     segment: 'home/area/68cbc2f1840349967b984264'
        //   },
        //   {
        //     _id: '68cbc303840349967b984266',
        //     icon: null,
        //     index: 0,
        //     level: 2,
        //     children: ['68cbc309840349967b984267'],
        //     title: '1',
        //     segment: 'home/area/68cbc2f1840349967b984264'
        //   }
        // ]

        function buildNestedTree(flatData: any) {
          const map = new Map()
          //console.log('flatData', flatData)

          // Copy node vào map
          for (const node of flatData) {
            map.set(node._id.toString(), { ...node, children: [] })
          }

          const allChildIds = new Set<string>()

          // Gắn children
          for (const node of flatData) {
            const current = map.get(node._id.toString())
            //console.log('current', flatData)

            const childIds = Array.isArray(node.children) ? node.children : []
            //console.log('childIds', childIds)
            for (const childId of childIds) {
              const childNode = map.get(childId.toString())
              //console.log('childNode', childNode)
              if (childNode) {
                // if (!childNode.children.length) {
                //   delete childNode.children
                // }
                current.children.push(childNode)
                allChildIds.add(childId.toString()) // ✅ đánh dấu node này là con
              }
            }

            // Sort con theo index
            current.children.sort((a: any, b: any) => a.index - b.index)
            //console.log('current', current)
          }

          // Root = node không nằm trong allChildIds
          const roots: any[] = []
          for (const [id, node] of map) {
            //console.log('node', node)
            //console.log('id', id)
            //console.log('allChildIds', allChildIds.has(id))
            if (!allChildIds.has(id)) {
              if (!node.children.length) {
                delete node.children
                roots.push(node)
              } else {
                roots.push(node)
              }
            } else {
              if (!node.children.length) {
                delete node.children
              }
              //roots.push(node)
            }
          }
          //console.log('roots', roots)
          // Sort root nếu muốn
          roots.sort((a, b) => a.index - b.index)
          return roots
        }

        kindResult.map((itemOne: any, indexOne: number) => {
          if (itemOne?.flatChildren?.length > 0) {
            kindResult[indexOne].children = buildNestedTree(itemOne.flatChildren)
            //console.log(indexOne, itemOne)
          } else {
            //kindResult[indexOne].children = itemOne.flatChildren
            delete kindResult[indexOne].flatChildren
            delete kindResult[indexOne].children
          }
          //delete kindResult[index].flatChildren
        })

        return {
          message: 'Siderbar show',
          code: 200,
          data: kindResult
        }
      } catch (error) {
        return {
          message: 'Error creating area',
          data: error,
          code: 500
        }
      }
    },
    getOneAreaById: async (_: any, args: { _id: string }, context: { locale: string }) => {
      try {
        const collectionArea = await areaModel()

        const dataArea = await collectionArea
          .aggregate([
            // B1: Lấy area
            {
              $match: { _id: new ObjectId(args._id) }
            },

            // B2: Lookup view
            {
              $lookup: {
                from: 'view',
                localField: 'viewId',
                foreignField: '_id',
                as: 'view'
              }
            },
            { $unwind: { path: '$view', preserveNullAndEmptyArrays: true } },

            // B3: Lookup widget trong view.left
            {
              $lookup: {
                from: 'widget',
                localField: 'view.view.left',
                foreignField: '_id',
                as: 'leftWidgets'
              }
            },
            // ⭐ B4: Gán leftWidgets vào view.view.left
            {
              $set: {
                'view.view.left': '$leftWidgets'
              }
            },
            {
              $project: {
                createdAt: 0,
                updatedAt: 0,
                createdBy: 0,
                updatedBy: 0,
                rootId: 0,
                adminId: 0,
                'view.createdAt': 0,
                'view.updatedAt': 0,
                'view.createdBy': 0,
                'view.updatedBy': 0,
                'view.rootId': 0,
                'view.adminId': 0
              }
            }
          ])
          .toArray()

        if (dataArea && dataArea.length > 0) {
          return {
            message: 'Successful',
            data: dataArea[0],
            code: 200
          }
        } else {
          return {
            message: 'Area not found',
            data: null,
            code: 401
          }
        }
      } catch (error) {
        return {
          message: 'Error getting area',
          data: error,
          code: 500
        }
      }
    }
  },
  Mutation: {
    // createArea: async (_: any, args: areaType) => {
    //   try {
    //     const collectionArea = await areaModel()
    //     let checkAraModel
    //     let checkAraModelFather
    //     switch (args.level) {
    //       case 0:
    //         checkAraModel = collectionArea[args.level]
    //         break
    //       case 1:
    //         checkAraModel = collectionArea[args.level]
    //         // ######### LÀM THÊM CHECK PHẢI CÓ AREA CHA TRƯỚC KHI TAO AREA CON ( TỐI ƯU LẠI)
    //         checkAraModelFather = await collectionArea[0]?.findOne({
    //           _id: new ObjectId(args.kindId)
    //         })
    //         if (!checkAraModelFather) {
    //           return {
    //             message: 'You need create',
    //             data: null,
    //             code: 400
    //           }
    //         } else {
    //           checkAraModelFather = collectionArea[0]
    //         }
    //         break
    //       case 2:
    //         checkAraModel = collectionArea[args.level]
    //         checkAraModelFather = await collectionArea[1]?.findOne({
    //           _id: new ObjectId(args.kindId)
    //         })
    //         if (!checkAraModelFather) {
    //           return {
    //             message: 'You need create',
    //             data: null,
    //             code: 400
    //           }
    //         } else {
    //           checkAraModelFather = await collectionArea[1]
    //         }
    //         break
    //       case 3:
    //         checkAraModel = collectionArea[args.level]
    //         checkAraModelFather = await collectionArea[2]?.findOne({
    //           _id: new ObjectId(args.kindId)
    //         })
    //         if (!checkAraModelFather) {
    //           return {
    //             message: 'You need create',
    //             data: null,
    //             code: 400
    //           }
    //         } else {
    //           checkAraModelFather = await collectionArea[2]
    //         }
    //         break
    //       case 4:
    //         checkAraModel = collectionArea[args.level]
    //         checkAraModelFather = await collectionArea[3]?.findOne({
    //           _id: new ObjectId(args.kindId)
    //         })
    //         if (!checkAraModelFather) {
    //           return {
    //             message: 'You need create',
    //             data: null,
    //             code: 400
    //           }
    //         } else {
    //           checkAraModelFather = await collectionArea[3]
    //         }
    //         break
    //       case 5:
    //         checkAraModel = collectionArea[args.level]
    //         checkAraModelFather = await collectionArea[4]?.findOne({
    //           _id: new ObjectId(args.kindId)
    //         })
    //         if (!checkAraModelFather) {
    //           return {
    //             message: 'You need create',
    //             data: null,
    //             code: 400
    //           }
    //         } else {
    //           checkAraModelFather = await collectionArea[4]
    //         }
    //         break
    //     }
    //     const checkArea = await checkAraModel?.findOne({
    //       adminId: new ObjectId(args.adminId),
    //       //segment: args.segment,
    //       'title.en': {
    //         en: args.title.en
    //       }
    //       // $or: [
    //       //   // Chỉ cần 2/3 trường khớp là đủ để từ chối tạo mới
    //       //   { $and: [{ level: args.level }, { index: args.index }] },
    //       //   { $and: [{ level: args.level }, { segment: args.segment }] },
    //       //   { $and: [{ index: args.index }, { segment: args.segment }] }
    //       // ]
    //     })
    //     if (checkArea) {
    //       return {
    //         message: 'Area already exists',
    //         data: null,
    //         code: 400
    //       }
    //     }
    //     const areaNew = {
    //       ...args,
    //       _id: new ObjectId(),
    //       createdAt: new Date(),
    //       updatedAt: new Date()
    //     }
    //     const area = await checkAraModel?.insertOne(areaNew)
    //     if (!area?.acknowledged) {
    //       return {
    //         message: 'Area created failed',
    //         data: null,
    //         code: 500
    //       }
    //     } else {
    //       // Chỉ thêm khi check lever bằng không
    //       if (!args.level) {
    //         const collectionKind = await kindModel()
    //         await collectionKind.updateOne(
    //           {
    //             _id: new ObjectId(args.kindId)
    //           },
    //           {
    //             $addToSet: {
    //               children: area.insertedId
    //             }
    //           }
    //         )
    //       } else {
    //         //const collectionFather = await checkAraModelFather
    //         await checkAraModelFather?.updateOne(
    //           {
    //             _id: new ObjectId(args.kindId)
    //           },
    //           {
    //             $addToSet: {
    //               children: area.insertedId
    //             }
    //           }
    //         )
    //       }
    //       return {
    //         message: 'Area created successfully',
    //         data: areaNew,
    //         code: 200
    //       }
    //     }
    //   } catch (error) {
    //     console.error('Error creating area:', error)
    //     return {
    //       message: 'Error creating area',
    //       data: null,
    //       code: 500
    //     }
    //   }
    // }
    createArea: async (_: any, args: areaType, context: { locale: string }) => {
      try {
        const collectionArea = await areaModel()
        // console.log('args', args)
        const checkArea = await collectionArea.findOne({
          adminId: new ObjectId(args.adminId), // hoặc bỏ nếu đã là ObjectId
          'title.en': args.title.en,
          level: args.level,
          index: args.index,
          kindId: ObjectId.isValid(args.kindId) ? new ObjectId(args.kindId) : (null as any)
          // $or: [
          //   // Chỉ cần 2/3 trường khớp là đủ để từ chối tạo mới
          //   { $and: [{ level: args.level }, { index: args.index }] },
          //   { $and: [{ level: args.level }, { segment: args.segment }] },
          //   { $and: [{ index: args.index }, { segment: args.segment }] }
          // ]
        })
        //console.log('checkArea', checkArea)
        if (checkArea) {
          return {
            message: 'Area already exists',
            data: null,
            code: 400
          }
        }
        const areaNew = {
          ...args,
          _id: new ObjectId(),
          kindId: args.kindId != ('' as any) ? new ObjectId(args.kindId) : (null as any),
          rootId: new ObjectId(args.rootId),
          adminId: new ObjectId(args.adminId),
          createdAt: new Date(),
          updatedAt: new Date()
        }
        const area = await collectionArea?.insertOne(areaNew as any)
        if (!area?.acknowledged) {
          return {
            message: 'Area created failed',
            data: null,
            code: 500
          }
        } else {
          // Chỉ thêm khi check lever bằng không
          if (args.level > 0) {
            //const collectionKind = await kindModel()
            const updateArea = await collectionArea.updateOne(
              {
                _id: new ObjectId(args.kindId)
              },
              {
                $addToSet: {
                  children: area.insertedId
                }
              }
            )
            //console.log('updateArea', updateArea)
          }
          const result = await resolversArea.Query.getSideBar(
            null,
            { adminId: args.adminId.toString() },
            { locale: context.locale }
          )
          return {
            message: 'Area created successfully',
            data: result,
            code: 200
          }
          // return {
          //   message: 'Area created successfully',
          //   data: areaNew,
          //   code: 200
          // }
        }
      } catch (error) {
        console.error('Error creating area:', error)
        return {
          message: 'Error creating area',
          data: null,
          code: 500
        }
      }
    },
    deleteOneAreaById: async (_: any, args: { _id: string }) => {
      try {
        console.log('args', args._id)
        const collectionArea = await areaModel()
        const areaResult = await collectionArea
          .aggregate([
            {
              $match: {
                _id: new ObjectId(args._id)
              }
            },
            {
              $graphLookup: {
                from: 'area',
                startWith: { $ifNull: ['$children', []] }, // nếu null thì thay bằng []
                connectFromField: 'children',
                connectToField: '_id',
                as: 'flatChildren', // kết quả phẳng
                maxDepth: 5,
                depthField: 'depth'
              }
            }
          ])
          .toArray()
        if (areaResult.length > 0) {
          if (ObjectId.isValid(areaResult[0].kindId)) {
            await collectionArea.updateOne(
              { _id: new ObjectId(areaResult[0].kindId) },
              { $pull: { children: new ObjectId(areaResult[0]._id) } }
            )
          }
          const allIds = [areaResult[0]._id, ...areaResult[0].flatChildren.map((d: any) => d._id)]
          const result = await collectionArea.deleteMany({ _id: { $in: allIds } })
          return {
            message: 'Area deleted successfully',
            data: result,
            code: 200
          }
        } else {
          return {
            message: 'Area not found',
            data: null,
            code: 401
          }
        }
      } catch (error) {
        //console.error('Error deleting area:', error)
        return {
          message: 'Error deleting area',
          data: null,
          code: 500
        }
      }
    }
  }
}

export default resolversArea
