import { areaModel } from '@/models/area'
import { DeviceType, deviceModel } from '../../models/device/index'
import { dataDeviceModel } from '@/models/datadevice/index'
import { dataModel } from '@/models/data/index'
import { widgetModel } from '@/models/widget/index'
import calculateFormula from '@/util/math/calculateFormula'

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

          //console.log('devices', devices)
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
      args: DeviceType & { startDate: string; endDate: string; rangeTime?: string; lang?: string; unit?: any }
    ) => {
      try {
        //console.log('unit', args.unit)
        const widgetCollection = await widgetModel()
        const device = await widgetCollection.findOne({ _id: new ObjectId(args._id) })
        let result: any[] = []
        //console.log('device', device?.detail?.chartOption)

        if (device) {
          const dataCollection = await dataModel()

          //const dataOptionChart = { ...device?.detail?.[0]?.option }

          const dataOptionChartNew = device?.detail

          switch (args?.rangeTime) {
            case '1m':
              result = await dataCollection
                .aggregate([
                  {
                    $match: {
                      deviceMeta: new ObjectId(device.deviceId),
                      timestamp: {
                        $gte: new Date(args.startDate),
                        $lte: new Date(args.endDate)
                      }
                    }
                  }
                ])
                .toArray()

              break
            case '5m':
              break
            case '15m':
              break
            case '30m':
              break
            case '60m':
              break
            case '1d':
              result = await dataCollection
                .aggregate([
                  {
                    $match: {
                      deviceMeta: new ObjectId(device.deviceId),
                      timestamp: {
                        $gte: new Date(args.startDate),
                        $lte: new Date(args.endDate)
                      }
                    }
                  },

                  // Tạo field day
                  {
                    $addFields: {
                      day: {
                        $dateToString: {
                          format: '%d/%m/%Y', // dd/mm/yyyy
                          date: '$timestamp',
                          timezone: 'Asia/Ho_Chi_Minh'
                        }
                      }
                    }
                  },

                  // Sort giảm để lấy record cuối ngày
                  { $sort: { timestamp: -1 } },

                  // Group theo ngày
                  {
                    $group: {
                      _id: '$day',
                      lastRecord: { $first: '$$ROOT' }
                    }
                  },

                  // ➜ Bỏ lớp lastRecord, đưa field ra ngoài
                  {
                    $replaceRoot: { newRoot: '$lastRecord' }
                  },

                  // Sắp xếp tăng theo ngày
                  { $sort: { timestamp: 1 } }
                ])
                .toArray()

              break
            case '7d':
              break
            case '30d':
              break
            default:
              console.warn(`rangeTime "${args?.rangeTime}" chưa được hỗ trợ`)
              result = []
          }

          // map to add data
          if (result && Array.isArray(result) && result.length > 0) {
            result.forEach((dataDay: any, indexDay: number) => {
              //const dataBefore = result[indexDay - 1]
              // cus tom new
              dataOptionChartNew.forEach((dataOne: any, indexOne: number) => {
                // type: "Pie chart"
                if (dataOne.type === 'pie') {
                  if (args?.rangeTime == '1d') {
                    dataOne?.option?.series?.forEach((dataTwo: any, indexTwo: number) => {
                      dataTwo.data.forEach((dataThree: any, indexThree: number) => {
                        if (dataDay?.[dataThree?.tagId]) {
                          dataOptionChartNew[indexOne].option.series[indexTwo].data[indexThree].value =
                            dataThree.value + (dataDay[dataThree.tagId] || 0)
                        }
                      })
                    })
                  }
                } else if (dataOne.type === 'line') {
                  dataOne?.option?.series?.forEach((dataTwo: any, indexTow: number) => {
                    // sử lý data nếu lấy theo ngày or theo phút
                    if (args?.rangeTime == '1d') {
                      if (dataDay?.[dataTwo?.tagId] !== undefined) {
                        // Xử lý data
                        let dataResult = calculateFormula(dataTwo.handle, { x: dataDay[dataTwo?.tagId] })
                        // Xử lý đơn vị
                        dataResult = calculateFormula(args?.unit?.[dataTwo?.unit]?.handle || 'x*1', { x: dataResult })
                        dataOptionChartNew[indexOne].option.series[indexTow].data.push(dataResult.toFixed(2))
                      } else {
                        dataOptionChartNew[indexOne].option.series[indexTow].data.push(null)
                      }
                    } else if (args?.rangeTime == '1m') {
                      if (dataDay?.[dataTwo?.tagId] !== undefined) {
                        // type interg
                        // dataTwo?.integ == 2
                        //const dataBefore =  result[indexDay - 1]
                        // Xử lý data và đơn vị của giá trị trước đó
                        let dataBefore = calculateFormula(dataTwo.handle, { x: result[indexDay - 1]?.[dataTwo?.tagId] })
                        dataBefore = calculateFormula(args?.unit?.[dataTwo?.unit]?.handle || 'x*1', { x: dataBefore })
                        // Xử lý data
                        let dataResult = calculateFormula(dataTwo.handle, { x: dataDay[dataTwo?.tagId] })
                        // Xử lý đơn vị
                        dataResult = calculateFormula(args?.unit?.[dataTwo?.unit]?.handle || 'x*1', { x: dataResult })
                        if (dataTwo?.integ == 2) {
                          const dataResultNew = dataResult - dataBefore?.[dataTwo?.tagId] || 0
                          dataOptionChartNew[indexOne].option.series[indexTow].data.push(
                            dataResultNew > 0 ? dataResultNew.toFixed(2) : 0
                          )
                        } else {
                          dataOptionChartNew[indexOne].option.series[indexTow].data.push(dataResult.toFixed(2) || 0)
                        }
                      } else {
                        dataOptionChartNew[indexOne].option.series[indexTow].data.push(null)
                      }
                    }
                  })
                  // custom and add data to xAxis
                  dataOne?.option?.xAxis?.forEach((dataTwo: any, indexTwo: number) => {
                    const date = new Date(dataDay?.[dataTwo?.tagId])
                    const localString =
                      args?.rangeTime == '1d'
                        ? date.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) // lấy ngày
                        : date.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })
                    if (dataDay?.[dataTwo?.tagId]) {
                      dataOptionChartNew[indexOne].option.xAxis[indexTwo].data.push(localString)
                    } else {
                      dataOptionChartNew[indexOne].option.xAxis[indexTwo].data.push(null)
                    }
                  })
                }
              })
            })

            dataOptionChartNew.forEach((dataOne: any, indexOne: number) => {
              // type: "Pie chart"
              if (dataOne.type === 'pie') {
                dataOne?.option?.series?.forEach((dataTwo: any, indexTwo: number) => {
                  dataTwo.data.forEach((dataThree: any, indexThree: number) => {
                    if (dataThree?.value) {
                      let dataResult = calculateFormula(dataThree.handle, { x: dataThree.value })
                      dataResult = calculateFormula(args?.unit?.[dataThree?.unit]?.handle || 'x*1', { x: dataResult })
                      dataOptionChartNew[indexOne].option.series[indexTwo].data[indexThree].value =
                        dataResult.toFixed(2)
                    }
                  })
                })
              }
            })
          }

          return {
            message: 'Get one device by product id success',
            data: {
              ...device,
              optionChart: dataOptionChartNew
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
        //console.log('args =>>>> expandDevice', args)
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
        //console.log('args ======> editOneDevice', args.data._id)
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
