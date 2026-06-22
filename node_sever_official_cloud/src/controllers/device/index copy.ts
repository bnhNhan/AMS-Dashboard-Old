import { areaModel } from '@/models/area'
import { DeviceType, deviceModel } from '../../models/device/index'
import { dataDeviceModel } from '@/models/datadevice/index'
import { dataModel } from '@/models/data/index'

import { ObjectId } from 'mongodb'

const resolversDevice = {
  Query: {
    getAllDevice: async (_: any, args: DeviceType) => {
      try {
        const deviceCollection = await deviceModel()
        const devices = await deviceCollection
          .aggregate([
            {
              $match: {
                areaId: new ObjectId(args.areaId),
                $or: [
                  { userId: new ObjectId(args.userId) },
                  { adminId: new ObjectId(args.adminId) },
                  { rootId: new ObjectId(args.rootId) }
                ]
              }
            },
            {
              $lookup: {
                from: 'data_device', //
                localField: 'dataDevice',
                foreignField: '_id',
                as: 'dataDevice'
              }
            },
            // {
            //   $unwind: '$dataDevice'
            // },
            {
              $project: {
                //_id: 0,
                createdAt: 0,
                updatedAt: 0,
                createdBy: 0,
                updatedBy: 0,
                rootId: 0,
                adminId: 0,
                userId: 0,
                areaId: 0,
                //dataDevice: 0
                'dataDevice.createdAt': 0,
                'dataDevice.updatedAt': 0,
                'dataDevice.createdBy': 0,
                'dataDevice.updatedBy': 0,
                'dataDevice.rootId': 0,
                'dataDevice.adminId': 0,
                'dataDevice.userId': 0,
                'dataDevice.areaId': 0
              }
            }

            // {
            //   $lookup: {
            //     from: 'data_device',
            //     let: { dataDeviceIds: '$devices.dataDevice' },
            //     pipeline: [
            //       {
            //         $match: {
            //           $expr: { $in: ['$_id', '$$dataDeviceIds'] }
            //         }
            //       }
            //     ],
            //     as: 'devices.dataDevice'
            //   }
            // },
            // {
            //   $group: {
            //     _id: '$_id',
            //     title: { $first: '$title' },
            //     devices: { $push: '$devices' }
            //   }
            // },
            // {
            //   $project: {
            //     createdAt: 0,
            //     updatedAt: 0,
            //     createdBy: 0,
            //     updatedBy: 0,

            //     'devices.createdAt': 0,
            //     'devices.updatedAt': 0,
            //     'devices.createdBy': 0,
            //     'devices.updatedBy': 0,
            //     'devices.rootId': 0,
            //     'devices.adminId': 0,
            //     'devices.userId': 0,
            //     'devices.areaId': 0,

            //     'devices.dataDevice.createdAt': 0,
            //     'devices.dataDevice.updatedAt': 0,
            //     'devices.dataDevice.createdBy': 0,
            //     'devices.dataDevice.updatedBy': 0,
            //     'devices.dataDevice.rootId': 0,
            //     'devices.dataDevice.adminId': 0,
            //     'devices.dataDevice.userId': 0,
            //     'devices.dataDevice.areaId': 0
            //     //'devices.dataDevice.deviceId': 0
            //   }
            // }
          ])
          .toArray()
        //console.log('devices =>>>>>>>>>>>>>>>>>>>>>>>', JSON.stringify(devices, null, 2))
        if (devices) {
          return {
            message: 'Get all devices success',
            code: 200,
            data: devices
          }
        } else {
          return {
            message: 'Area not found',
            code: 401,
            data: null
          }
        }
      } catch (error) {
        console.error('Error getting all devices:', error)
        return {
          message: 'Failed to get all devices',
          data: null,
          code: 500
        }
      }
    },
    getAllDeviceByUserId: async (_: any, args: DeviceType) => {
      try {
        const deviceCollection = await deviceModel()
        const devices = await deviceCollection.find({ userId: new ObjectId(args.userId) }).toArray()
        if (devices) {
          const devices = await deviceCollection
            .aggregate([
              { $match: { userId: new ObjectId(args.userId) } },
              //lấy data của device
              {
                $lookup: {
                  from: 'data_device', //
                  localField: 'dataDevice',
                  foreignField: '_id',
                  as: 'dataDevice'
                }
              },
              // Lấy dataDeviceToday (data của ngày hôm nay)
              // Lấy data cuối cùng trong ngày hôm nay
              {
                $lookup: {
                  from: 'data', // collection cần join
                  let: { deviceId: '$_id' }, // truyền _id của thiết bị sang
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $eq: ['$deviceMeta', '$$deviceId'] // so sánh deviceMeta trong data với _id trong device
                        }
                      }
                    },
                    {
                      $match: {
                        timestamp: {
                          $gte: new Date(new Date().setHours(0, 0, 0, 0)),
                          $lte: new Date(new Date().setHours(23, 59, 59, 999))
                        }
                      }
                    },
                    { $sort: { timestamp: -1 } }, // lấy mới nhất trong ngày
                    { $limit: 1 }
                  ],
                  as: 'dataDeviceToday'
                }
              },
              {
                $lookup: {
                  from: 'data',
                  let: { deviceId: '$_id' },
                  pipeline: [
                    {
                      $match: {
                        $expr: {
                          $and: [
                            { $eq: ['$deviceMeta', '$$deviceId'] },
                            {
                              // loại bỏ dữ liệu của hôm nay
                              $lt: [
                                {
                                  $dateTrunc: { date: '$timestamp', unit: 'day' }
                                },
                                {
                                  $dateTrunc: { date: '$$NOW', unit: 'day' }
                                }
                              ]
                            }
                          ]
                        }
                      }
                    },
                    // sắp xếp mới nhất trước
                    { $sort: { timestamp: -1 } },
                    // chỉ lấy 1 bản ghi gần nhất
                    { $limit: 1 }
                  ],
                  as: 'dataDeviceNearestDay'
                }
              },
              {
                $project: {
                  //_id: 0,
                  img: 0,
                  createdAt: 0,
                  updatedAt: 0,
                  createdBy: 0,
                  updatedBy: 0,
                  //rootId: 0,
                  //adminId: 0,
                  //userId: 0,
                  //areaId: 0,
                  //dataDevice: 0
                  'dataDevice.createdAt': 0,
                  'dataDevice.updatedAt': 0,
                  'dataDevice.createdBy': 0,
                  'dataDevice.updatedBy': 0,
                  'dataDevice.rootId': 0,
                  'dataDevice.adminId': 0,
                  'dataDevice.userId': 0,
                  'dataDevice.areaId': 0,
                  'dataDevice.img': 0
                }
              }
            ])
            .toArray()

          console.log('devices', devices)
          return {
            message: 'Get all devices by user id success',
            code: 200,
            data: devices
          }
        } else {
          return {
            message: 'User not found',
            code: 401,
            data: null
          }
        }
      } catch (error) {
        console.error('Error getting all devices by user id:', error)
        return {
          message: 'Failed to get all devices by user id',
          data: null,
          code: 500
        }
      }
    },
    getOneDevice: async (_: any, args: DeviceType) => {
      try {
        //console.log('args HN +>>>>>>>>>>>>>', args)
        const deviceCollection = await deviceModel()
        const device = await deviceCollection
          .aggregate([
            { $match: { _id: new ObjectId(args._id) } },
            {
              $lookup: {
                from: 'data_device',
                localField: 'dataDevice',
                foreignField: '_id',
                as: 'dataDevice'
              }
            },
            {
              $lookup: {
                from: 'data', // collection cần join
                let: { deviceId: '$_id' }, // truyền _id của thiết bị sang
                pipeline: [
                  {
                    $match: {
                      $expr: {
                        $eq: ['$deviceMeta', '$$deviceId'] // so sánh deviceMeta trong data với _id trong device
                      }
                    }
                  },
                  {
                    $match: {
                      timestamp: {
                        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
                        $lte: new Date(new Date().setHours(23, 59, 59, 999))
                      }
                    }
                  },
                  { $sort: { timestamp: -1 } }, // lấy mới nhất trong ngày
                  { $limit: 1 }
                ],
                as: 'dataDeviceToday'
              }
            },
            {
              $lookup: {
                from: 'data',
                let: { deviceId: '$_id' },
                pipeline: [
                  {
                    $match: {
                      $expr: {
                        $and: [
                          { $eq: ['$deviceMeta', '$$deviceId'] },
                          {
                            // loại bỏ dữ liệu của hôm nay
                            $lt: [
                              {
                                $dateTrunc: { date: '$timestamp', unit: 'day' }
                              },
                              {
                                $dateTrunc: { date: '$$NOW', unit: 'day' }
                              }
                            ]
                          }
                        ]
                      }
                    }
                  },
                  // sắp xếp mới nhất trước
                  { $sort: { timestamp: -1 } },
                  // chỉ lấy 1 bản ghi gần nhất
                  { $limit: 1 }
                ],
                as: 'dataDeviceNearestDay'
              }
            },
            {
              $project: {
                //_id: 0,
                img: 0,
                createdAt: 0,
                updatedAt: 0,
                createdBy: 0,
                updatedBy: 0,
                rootId: 0,
                //adminId: 0,
                userId: 0,
                //areaId: 0,
                'dataDevice.createdAt': 0,
                'dataDevice.updatedAt': 0,
                'dataDevice.createdBy': 0,
                'dataDevice.updatedBy': 0,
                'dataDevice.rootId': 0,
                'dataDevice.adminId': 0,
                'dataDevice.userId': 0,
                'dataDevice.areaId': 0,
                'dataDevice.img': 0,
                'dataDevice.deviceId': 0
              }
            }
          ])
          .toArray()

        if (device) {
          return {
            message: 'Get one device success',
            code: 200,
            data: device?.[0]
          }
        } else {
          return {
            message: 'Device not found',
            code: 401,
            data: null
          }
        }
      } catch (error) {
        console.error('Error getting one device:', error)
        return {
          message: 'Failed to get one device',
          data: null,
          code: 500
        }
      }
    },
    getOneDeviceByProductId: async (
      _: any,
      args: DeviceType & { startDate: string; endDate: string; lang?: string; unit?: any }
    ) => {
      try {
        //console.log('args', args)
        const deviceCollection = await dataDeviceModel()

        const device = await deviceCollection.findOne({ _id: new ObjectId(args._id) })

        //console.log('device', device?._id)

        if (device) {
          const dataCollection = await dataModel()

          const result = await dataCollection
            .aggregate([
              {
                $match: {
                  dataDeviceId: new ObjectId(device.deviceId),
                  createdAt: { $gte: new Date(args.startDate), $lte: new Date(args.endDate) }
                }
              },
              {
                $group: {
                  _id: null,
                  // gom toàn bộ mảng data lại
                  allData: { $push: '$data' },
                  // lấy phần tử cuối của từng data và gom lại thành 1 mảng
                  dataDay: { $push: { $arrayElemAt: ['$data', -1] } }
                }
              },
              {
                $project: {
                  // flatten mergedData thành 1 mảng duy nhất
                  allData: {
                    $reduce: {
                      input: '$allData',
                      initialValue: [],
                      in: { $concatArrays: ['$$value', '$$this'] }
                    }
                  },
                  dataDay: 1
                }
              }
            ])
            .toArray()

          const option = {
            // tooltip: {
            //   trigger: 'axis',
            //   axisPointer: {
            //     type: 'shadow'
            //   }
            // },
            // legend: {},
            xAxis: [
              {
                type: 'category',
                data: [] as any[]
              }
            ],
            yAxis: [] as any[],
            series: [] as any[]
            // series: [
            //   {
            //     name: 'Air commumtion',
            //     type: 'bar',
            //     stack: 'm3',
            //     yAxisIndex: 0,
            //     emphasis: {
            //       focus: 'series'
            //     },
            //     data: [320, 332, 301, 334, 390, 330, 320, 2000]
            //   },
            //   {
            //     name: 'Air saving',
            //     type: 'bar',
            //     stack: 'm3',
            //     yAxisIndex: 0,
            //     emphasis: {
            //       focus: 'series'
            //     },
            //     data: [320, 332, 301, 334, 390, 330, 320, 2000]
            //   },
            //   {
            //     name: 'Time operation',
            //     type: 'bar',
            //     yAxisIndex: 2,
            //     stack: 'Ad',
            //     label: {
            //       show: true,
            //       formatter: (params) => ((params.value * 100) / 24).toFixed(0) + '%'
            //     },
            //     emphasis: {
            //       focus: 'series'
            //     },
            //     data: [10, 12, 12, 12, 12, 12, 12, 12]
            //   },
            //   {
            //     name: 'Time Off',
            //     barWidth: 5,
            //     type: 'bar',
            //     yAxisIndex: 2,
            //     stack: 'Ad',
            //     emphasis: {
            //       focus: 'series'
            //     },
            //     label: {
            //       show: true,
            //       formatter: (params) => ((params.value * 100) / 24).toFixed(0) + '%'
            //     },
            //     data: [14, 12, 12, 12, 12, 12, 12, 12]
            //   },
            //   {
            //     name: 'Flow',
            //     barWidth: 5,
            //     type: 'line',
            //     yAxisIndex: 1,
            //     stack: 'Ad',
            //     emphasis: {
            //       focus: 'series'
            //     },
            //     itemStyle: {
            //       color: 'red' // xanh
            //     },
            //     data: [14, 12, 12, 12, 12, 12, 12, 12]
            //   }
            // ]
          }

          const offset = {
            left: {
              active: false,
              value: 0
            },
            right: {
              active: false,
              value: 0
            }
          }

          device?.mappingI?.map((dataInput: any) => {
            if (option.yAxis[dataInput?.unit?.index] === undefined || option.yAxis[dataInput?.unit?.index] === null) {
              option.yAxis[dataInput?.unit?.index] = {
                type: 'value',
                name: dataInput?.unit?.call,
                position: dataInput?.unit?.index % 2 === 0 ? 'left' : 'right',
                offset: dataInput?.unit?.index % 2 ? offset.left.value : offset.right.value
              }
              if (dataInput?.unit?.index % 2 === 0 && offset.left.active === true) {
                offset.left.value = offset.left.value + 60
              } else if (dataInput?.unit?.index % 2 === 1 && offset.right.active === true) {
                offset.right.value = offset.right.value + 60
              }
              if (option.yAxis[dataInput?.unit?.index].position === 'left') {
                offset.left.active = true
              } else {
                offset.right.active = true
              }
            }
            option.series.push({
              ...dataInput.chart.series,
              name: dataInput?.name.en,
              nodeId: dataInput?.nodeId,
              yAxisIndex: dataInput?.unit?.index
            })
          })

          // thêm data vào chart

          result[0]?.dataDay.forEach((dataDay: any) => {
            option.series.map((dataOne, indexOne) => {
              if (dataDay?.[dataOne?.nodeId] !== undefined) {
                option.series[indexOne].data.push(dataDay[dataOne.nodeId])
              }
            })
            option.xAxis[0].data.push(dataDay.timeStamp.split('T')[0])
          })

          //console.log('option', option)
          return {
            message: 'Get one device by product id success',
            data: {
              ...device,
              data: result[0],
              optionChart: option
            },
            code: 200
          }
        } else {
          return {
            message: 'Device not found',
            data: null,
            code: 401
          }
        }
      } catch {
        return {
          message: 'Failed to get one device by product id',
          data: null,
          code: 500
        }
      }
    }
  },
  Mutation: {
    createDevice: async (_: any, args: DeviceType) => {
      try {
        //console.log('args', args)
        //console.log('args hieu nhan nek', args)
        const areaCollection = await areaModel()
        const area = await areaCollection.findOne({
          _id: new ObjectId(args.areaId)
        })
        //console.log('area', area)
        if (area) {
          const deviceCollection = await deviceModel()
          const dataCheck = await deviceCollection.findOne({
            productId: args.productId
          })
          if (dataCheck) {
            return {
              message: 'Device exiting',
              code: 401,
              data: null
            }
          }
          const { mapping, ...filterData } = args

          const _idDevice = new ObjectId()

          const newDevice = {
            _id: _idDevice,
            ...filterData,
            areaId: area._id,
            rootId: area.rootId,
            adminId: area.adminId,
            userId: new ObjectId(args.userId),
            createdAt: new Date(),
            updatedAt: new Date(),
            createdBy: new ObjectId(args.userId),
            updatedBy: new ObjectId(args.userId)
          }
          const result = await deviceCollection.insertOne(newDevice as DeviceType)
          await areaCollection.updateOne(
            { _id: new ObjectId(args.areaId) },
            { $addToSet: { devices: result.insertedId } }
          )

          const dataDeviceCollection = await dataDeviceModel()
          if (mapping) {
            mapping?.map(async (item: any, index: number) => {
              //console.log('item', item, index)
              const dataDevice = await dataDeviceCollection.insertOne({
                ...item,
                _id: new ObjectId(),
                areaId: area._id,
                adminId: area.adminId,
                rootId: area.rootId,
                deviceId: _idDevice,
                userId: new ObjectId(args.userId),
                createdAt: new Date(),
                updatedAt: new Date(),
                createdBy: new ObjectId(args.userId),
                updatedBy: new ObjectId(args.userId)
              })
              await deviceCollection.updateOne({ _id: _idDevice }, { $addToSet: { dataDevice: dataDevice.insertedId } })
            })
          }
          return {
            message: 'Create device success',
            code: 200,
            data: result
          }
        } else {
          return {
            message: 'Area not found',
            code: 401,
            data: null
          }
        }
      } catch (error) {
        console.error('Error creating user:', error)
        return {
          message: 'Failed to create device',
          data: null,
          code: 500
        }
      }
    },
    expandDevice: async (_: any, args: DeviceType) => {
      try {
        console.log('args =>>>> expandDevice', args)
        const deviceCollection = await deviceModel()
        const { mapping, ...filterData } = args

        const device = await deviceCollection.findOne({ _id: new ObjectId(args._id) })
        const insertedIds: ObjectId[] = []
        if (device) {
          const dataDeviceCollection = await dataDeviceModel()
          await Promise.all(
            (mapping || []).map(async (item: any) => {
              const insertResult = await dataDeviceCollection.insertOne({
                ...item,
                _id: new ObjectId(),
                areaId: device.areaId,
                adminId: device.adminId,
                rootId: device.rootId,
                deviceId: device._id,
                userId: device.userId,
                createdAt: new Date(),
                updatedAt: new Date(),
                createdBy: new ObjectId(args.userId),
                updatedBy: new ObjectId(args.userId)
              })
              insertedIds.push(insertResult.insertedId)
              await deviceCollection.updateOne(
                { _id: device._id },
                { $addToSet: { dataDevice: insertResult.insertedId } }
              )
            })
          )
          // Lấy lại toàn bộ data vừa insert
          const newData = await dataDeviceCollection.find({ _id: { $in: insertedIds } }).toArray()

          return {
            message: 'Expand device success',
            code: 200,
            data: newData
          }
        } else {
          return {
            message: 'Device not found',
            code: 401,
            data: null
          }
        }
      } catch (error) {
        //console.error('Error expanding device:', error)
        return {
          message: 'Failed to expand device',
          data: null,
          code: 500
        }
      }
    },
    deleteOneDevice: async (_: any, args: DeviceType) => {
      try {
        const deviceCollection = await deviceModel()

        const dataDeviceCollection = await dataDeviceModel()
        const dataDevice = await dataDeviceCollection.findOne({ _id: new ObjectId(args._id) })
        if (dataDevice) {
          const result = await dataDeviceCollection.deleteOne({ _id: new ObjectId(args._id) })
          await deviceCollection.updateOne(
            { _id: dataDevice.deviceId },
            { $pull: { dataDevice: new ObjectId(args._id) } }
          )
          return {
            message: 'Delete one data device success',
            code: 200,
            data: dataDevice
          }
        } else {
          return {
            message: 'Data device not found',
            code: 401,
            data: null
          }
        }
      } catch (error) {
        console.error('Error deleting device:', error)
        return {
          message: 'Failed to delete one device',
          data: null,
          code: 500
        }
      }
    },
    editOneDevice: async (_: any, args: Record<string, any>) => {
      try {
        console.log('args ======> editOneDevice', args.data._id)
        const dataDeviceCollection = await dataDeviceModel()
        const result = await dataDeviceCollection.updateOne(
          { _id: new ObjectId(args.data._id) },
          {
            $set: {
              subname: args.data.subname,
              name: args.data.name,
              saveDb: args.data.saveDb,
              img: args.data.img,
              mappingI: args.data.mappingI,
              activeLog: args.data.activeLog
            }
          }
        )

        if (result.matchedCount > 0) {
          return {
            message: 'Edit one data device success',
            code: 200,
            data: result
          }
        } else {
          return {
            message: 'Data device not found',
            code: 401,
            data: null
          }
        }
      } catch (error) {
        console.error('Error editing device:', error)
        return {
          message: 'Failed to edit one device',
          data: null,
          code: 500
        }
      }
    }
  }
}
export default resolversDevice
