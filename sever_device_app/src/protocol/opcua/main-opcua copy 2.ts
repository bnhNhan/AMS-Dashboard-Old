import { ReadValueIdOptions, MonitoringParametersOptions, TimestampsToReturn, MonitoringMode } from 'node-opcua'
//import { evaluate } from 'mathjs'

import connectOPCUaServer from './connection-opcua'

import { getDate } from '../../utils/time'

import { publishMessageMqtt, unsubscribeFromTopicMqtt, subscribeToTopicMqtt, connectMQTT } from '../mqtt/connection'
import saveDataDb from '@/controllers/data/save-data-db'
import { roundTo } from '@/utils/handle-number'
import { updateFileOpcUa } from '@/utils/operation-file'

import { sendDeviceAlert } from '@/utils/form-email-alert'
import { registerOpcUaSession, unregisterOpcUaSession } from './opcua-registry'

function isSubscriptionActive(subscription: any): boolean {
  return !!subscription && subscription.isActive === true
}

function canTerminateMonitor(monitor: any, subscription: any): boolean {
  return !!monitor && typeof monitor.terminate === 'function' && isSubscriptionActive(subscription)
}

function canTerminateSubscription(subscription: any): boolean {
  return !!subscription && typeof subscription.terminate === 'function' && isSubscriptionActive(subscription)
}

function canCloseSession(session: any): boolean {
  return !!session && typeof session.close === 'function' && !session.hasBeenClosed?.()
}

function canDisconnectClient(clientOPCUA: any): boolean {
  return !!clientOPCUA && typeof clientOPCUA.disconnect === 'function' && !clientOPCUA.isUnusable?.()
}

async function runCleanupStep(label: string, fn: () => Promise<unknown>, shouldRun = true) {
  if (!shouldRun) {
    console.log(`ℹ️ ${label}, skip`)
    return
  }
  try {
    await fn()
    console.log(`✅ ${label}`)
  } catch (err) {
    console.error(`❌ ${label}:`, err)
  }
}

async function cleanup(monitorData: any, subscription: any, session: any, clientOPCUA: any, urlMqtt: string) {
  console.log('\n🧹 Cleaning up OPC UA resources...')

  if (urlMqtt) {
    await runCleanupStep('MQTT unsubscribe', () => unsubscribeFromTopicMqtt(urlMqtt))
  }

  const monitors = Array.isArray(monitorData) ? monitorData : monitorData ? [monitorData] : []
  for (const m of monitors) {
    await runCleanupStep('MonitorData terminated', () => m.terminate(), canTerminateMonitor(m, subscription))
  }

  await runCleanupStep(
    'Subscription terminated',
    () => subscription.terminate(),
    canTerminateSubscription(subscription)
  )

  await runCleanupStep('Session closed', () => session.close(), canCloseSession(session))

  await runCleanupStep('Client disconnected', () => clientOPCUA.disconnect(), canDisconnectClient(clientOPCUA))

  console.log('✅ Cleanup done')
}

// Hàm chuyển đổi object thành object mới chỉ có 1 level
function flattenOneLevel(obj: any, data?: any) {
  const result: any = {}
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, value) // merge vào
    } else {
      result[key] = value
    }
  }
  return result
}

function setAllValuesToNull(obj: any, value?: any) {
  if (Array.isArray(obj)) {
    return obj.map(() => value) // nếu là mảng thì đổi tất cả thành value
  } else if (typeof obj === 'object' && obj !== null) {
    const result: any = {}
    for (const key in obj) {
      result[key] = setAllValuesToNull(obj[key], value) // đệ quy vào object con
    }
    return result
  } else {
    return value // nếu là primitive thì đổi thành value
  }
}

async function mainOPCUa(param: any) {
  try {
    //console.log('mainOPCUa +>>>>>>>>>>>>>>>>>>>>>>>>>')
    let allData: any = {
      _id: param?._id,
      dataSaveDb: {
        connectMain: false
      },
      noSaveDb: {}
    }

    let runTickTime = false // true: đang reset data của 1 ngày đang hoạt động, false: đang hoạt động
    let isNewDay = false // true: đang chuyển ngày, false: đang hoạt động
    let timeMoment = 0
    let tickTimeTimeoutId: NodeJS.Timeout | null = null

    let startMoment = process.hrtime.bigint()

    function tickTime() {
      // Clear timeout cũ nếu có (tránh rò rỉ bộ nhớ)
      if (tickTimeTimeoutId) {
        clearTimeout(tickTimeTimeoutId)
        tickTimeTimeoutId = null
      }

      // Dừng tính toán nếu đang reset
      if (runTickTime) return

      const now = process.hrtime.bigint()
      const elapsedSeconds = Number(now - startMoment) / 1e9 // tính bằng giây
      const elapsedHours = elapsedSeconds / 3600 // đổi sang giờ
      timeMoment = elapsedHours
      // Tính thời gian còn lại đến mốc giây kế tiếp (chính xác đến millisecond)
      const nextTick = 1000 - ((elapsedSeconds * 1000) % 1000)
      tickTimeTimeoutId = setTimeout(tickTime, nextTick)
    }

    tickTime()

    // biến để tính data trước đó cho funtion Ams saving
    let allDataBuffer: any = {}

    // url mqtt
    //const urlMqtt = `${param?.adminId}/${param?.areaId}/${param?._id}`

    const urlMqtt = `${param?.adminId}/${param?._id}`

    let today = getDate()

    const nodeIDInput: any[] = []

    //const data_handle_total: any = {}

    const expandData: any[] = []

    let time_save_db = param?.cycle.saveDb / param?.cycle?.main // Time save db 1000s = time save data base / time main chuyển đổi thành phút
    //let time_save_db = param?.cycle.saveDb / param?.bridge?.[0]?.cycle // Time save db 1000s = time save data base / time main chuyển đổi thành phút
    let time_save_db_count = 0

    const dataNeedResetPassDay: any[] = []

    // khởi tạo các data trước
    param?.dataDevice?.forEach((dataOne: any) => {
      dataOne.mappingI.forEach((dataNodeId: any) => {
        nodeIDInput.push({ ...dataNodeId, nameMachine: dataOne.name.en, _id: dataOne._id })
        if (dataNodeId?.resetDay != undefined) {
          dataNeedResetPassDay.push({
            tagId: dataNodeId.tagId,
            value: dataNodeId.resetDay
          })
        }
        if (dataNodeId?.saveDb) {
          allData.dataSaveDb[dataNodeId.tagId] = dataNodeId.default
        } else {
          allData.noSaveDb[dataNodeId.tagId] = dataNodeId.default
        }
        if (dataNodeId?.expand?.length > 0) {
          dataNodeId.expand.forEach((itemOne: any) => {
            expandData.push({ ...itemOne, tagId: dataNodeId.tagId })
            itemOne?.value.forEach((itemTwo: any) => {
              // check reset day
              if (itemTwo?.resetDay != undefined) {
                dataNeedResetPassDay.push({
                  tagId: itemTwo.tagId,
                  value: itemTwo.resetDay
                })
              }
              // skip ở đâu là phần còn lại
              if (itemTwo?.skip === false) {
                allData.dataSaveDb[itemTwo.tagId] = 0
                allDataBuffer[itemTwo.tagId] = 0
              }
              // check unit call là h thì tính time
              if (itemTwo.unit.call === 'h') {
                allDataBuffer[itemTwo.tagId + '_time'] = 0
                allDataBuffer[itemTwo.tagId + '_timeBefore'] = undefined
                // check reset day
                if (itemTwo?.resetDay != undefined) {
                  dataNeedResetPassDay.push({
                    tagId: itemTwo.tagId + '_time',
                    value: itemTwo.resetDay
                  })
                  dataNeedResetPassDay.push({
                    tagId: itemTwo.tagId + '_timeBefore',
                    value: itemTwo.resetDay
                  })
                }
              }
              //option riêng cho AMS
              if (itemTwo?.amsSaving == true) {
                allDataBuffer[itemTwo.tagId] = []
                allDataBuffer[itemTwo.tagId + '_time'] = 0
                allDataBuffer[itemTwo.tagId + '_timeBefore'] = undefined
                allDataBuffer[itemTwo.tagId + '_before'] = undefined
                if (itemTwo?.resetDay != undefined) {
                  dataNeedResetPassDay.push({
                    tagId: itemTwo.tagId + '_time',
                    value: itemTwo.resetDay
                  })
                  dataNeedResetPassDay.push({
                    tagId: itemTwo.tagId + '_timeBefore',
                    value: itemTwo.resetDay
                  })
                  // reset data before
                  dataNeedResetPassDay.push({
                    tagId: itemTwo.tagId + '_before',
                    value: itemTwo.resetDay
                  })
                }
              }
            })
          })
        }
      })
    })

    // nếu trước đó đã có data thì push vào ( trường hợp áp dừng rồi hoạt động trợ lại)
    if (param?.dataDeviceToday?.length > 0) {
      const { _id, timestamp, deviceMeta, ...dataSaveDbNew } = param?.dataDeviceToday[0]
      allData.dataSaveDb = dataSaveDbNew
    }

    param.setting.monitorItems.itemsToMonitor = nodeIDInput

    const clientOPCUA = await connectOPCUaServer(param.setting.OPCUAClient, param.setting.connect)

    if (clientOPCUA == null) {
      return null
    }

    //console.log('dataNeedResetPassDay', dataNeedResetPassDay)

    clientOPCUA.on('start_reconnection', () => {
      console.log('🔄 Bắt đầu reconnect...')
    })

    clientOPCUA.on('connection_lost', () => {
      console.error('❌ Mất kết nối:')
      allData.dataSaveDb.connectMain = false
      //const dataAllNull = setAllValuesToNull(allData, null)
      //allData = dataAllNull
    })

    clientOPCUA.on('connection_reestablished', () => {
      console.log('✅ Kết nối lại thành công')
      allData.dataSaveDb.connectMain = true
    })

    clientOPCUA.on('backoff', (retry, delay) => {
      console.log(`⏳ Thử lại lần ${retry} sau ${delay}ms`)
    })

    clientOPCUA.on('close', () => {
      console.log('🔌 Kết nối đã đóng')
    })

    clientOPCUA.on('session_closed', () => {
      console.log('⚠️ Session bị đóng')
    })

    clientOPCUA.on('keepalive', () => {
      console.log('💓 Keepalive')
    })

    clientOPCUA.on('timed_out_request', (request) => {
      console.warn('⌛ Request bị timeout:', request)
    })

    clientOPCUA.on('error', (err) => {
      console.error('🚨 Lỗi OPC UA:', err?.message || err)
    })

    //console.log('param', param)
    const session = await clientOPCUA?.createSession(param.setting.createSession)
    //console.log('session', session)
    const subscription = await session?.createSubscription2(param.setting.createSubscription2!)

    const monitorData = await subscription?.monitorItems(
      param.setting.monitorItems?.itemsToMonitor as ReadValueIdOptions[],
      param.setting.monitorItems?.requestedParameters as MonitoringParametersOptions,
      param.setting.monitorItems?.timestampsToReturn as TimestampsToReturn
    )

    //console.log("monitorData", monitorData)

    const datahandle = param.setting.monitorItems?.itemsToMonitor

    //console.log("datahandle", datahandle)

    //console.log('datahandle', datahandle)
    //console.log('monitorData', monitorData)

    monitorData
      ?.on('initialized', () => {
        console.log('Connected and started monitoring!')
      })
      .on('changed', (monitoredItem: any, dataValue: any, index: number) => {
        try {
          //console.log('monitoredItem', monitoredItem)
          // value là giá trị của data
          //console.log('dataValue', dataValue)
          //dataValue DataValue { value: Variant { dataType: 4, arrayType: 0, value: 294, dimensions: null }, statusCode: ConstantStatusCode { _value: 0, _description: 'The operation succeeded.', _name: 'Good' }, sourceTimestamp: 1601-01-01T01:12:00.371Z, sourcePicoseconds: 0, serverTimestamp: 1601-01-01T01:12:00.371Z, serverPicoseconds: 0 } giải thích từng mục
          //console.log('index', index)
          if (dataValue?.statusCode?.name === 'Good') {
            // data good
          } else {
            // data not good
          }
          // index là vị trí của data trong mảng datahandle
          const tagId = datahandle?.[index]?.tagId?.toString?.() ?? 'unknown'
          // runTickTime phải bằng false thì mới update dữ liệu ( ko update dữ liệu khi đang reset data của ngày )
          if (tagId !== 'unknown' && dataValue?.value?.value !== undefined) {
            //const result = evaluate(datahandle[index].handle, { x: dataValue.value.value })
            // check scope and deferend data input
            const checkInput = eval(datahandle[index].code.split('x').join(dataValue?.value?.value?.toString()))
            //console.log('checkInput', checkInput)
            //console.log('dataValue.value.value', dataValue.value.value)
            // Ko tính toán khi đang reset data của 1 ngày đang hoạt động
            if (!isNewDay) {
              if (checkInput) {
                const result = roundTo(
                  eval(datahandle[index].handle.split('x').join(dataValue.value.value.toString())),
                  2 // datahandle[index].decimals
                )
                //console.log('result', result)
                // check data có phải dang tính tổng ko
                if (datahandle[index].integ) {
                  if (!allDataBuffer?.[`${tagId}_noReset`]) {
                    allDataBuffer[`${tagId}_noReset`] = result
                    allDataBuffer[tagId + '_totalBefore'] = allData?.dataSaveDb?.[tagId] || 0
                  } else {
                    //
                    if (datahandle?.[index]?.saveDb) {
                      allData.dataSaveDb[tagId] =
                        (result - allDataBuffer[`${tagId}_noReset`] <= 0
                          ? 0
                          : result - allDataBuffer[`${tagId}_noReset`]) + allDataBuffer[tagId + '_totalBefore']
                    } else {
                      allData[tagId] =
                        (result - allDataBuffer[`${tagId}_noReset`] <= 0
                          ? 0
                          : result - allDataBuffer[`${tagId}_noReset`]) + allDataBuffer[tagId + '_totalBefore']
                    }
                    allDataBuffer[tagId + '_totalBefore'] = allData.dataSaveDb[tagId]
                    allDataBuffer[`${tagId}_noReset`] = result
                  }
                } else {
                  if (datahandle[index]?.saveDb) {
                    allData.dataSaveDb[tagId] = result
                  } else {
                    allData[tagId] = result
                  }
                }
              }
            }
            if (datahandle?.[index]?.reset) {
              const result = roundTo(
                eval(datahandle[index].handle.split('x').join(dataValue.value.value.toString())),
                2 // datahandle[index].decimals
              )
              if (datahandle[index]?.saveDb) {
                allData.dataSaveDb[tagId] = result
              } else {
                allData[tagId] = result
              }
              datahandle[index].reset.forEach((itemOne: any) => {
                const dataHandle = eval(itemOne.code.split('x').join(dataValue?.value?.value?.toString()))
                //console.log('dataHandle', dataHandle)
                if (dataHandle) {
                  allData.dataSaveDb[itemOne.tagId] = itemOne.value
                }
              })
            }
          }
        } catch (err) {
          console.log('err', err)
        }
      })
      .on('err', (message) => {
        console.error('err:', message)
      })
      .on('terminated', (error) => {
        if (error) console.error('Stop monitoring due to error:', error)
      })

    subscribeToTopicMqtt(`${urlMqtt}/ctr`)

    const mqttClient = await connectMQTT()
    //let isNewDay = false

    let sendMqttStopped = false
    let sendMqttTimeoutId: NodeJS.Timeout | null = null
    let sendMqttInterval: NodeJS.Timeout | undefined
    const cycleMainMs = param?.cycle?.main ?? 1000

    const stopDeviceLoops = () => {
      runTickTime = true
      sendMqttStopped = true
      if (sendMqttTimeoutId) {
        clearTimeout(sendMqttTimeoutId)
        sendMqttTimeoutId = null
      }
      if (sendMqttInterval) {
        clearInterval(sendMqttInterval)
        sendMqttInterval = undefined
      }
      if (tickTimeTimeoutId) {
        clearTimeout(tickTimeTimeoutId)
        tickTimeTimeoutId = null
      }
    }

    async function sendMqttLoopTick() {
      if (sendMqttStopped) return
      try {
        console.log('allData', allData)
        console.log('allDataBuffer', allDataBuffer)
        // Reset data sau 1 ngày - ĐẢM BẢO RESET TRƯỚC KHI XỬ LÝ VÀ SAVE
        const currentDate = getDate()
        isNewDay = today !== currentDate

        //console.log(`🔄 Chuyển ngày: ${today} → ${currentDate}`)

        if (isNewDay) {
          console.log(`🔄 Chuyển ngày: ${today} → ${currentDate}`)
          runTickTime = true
          // Reset data sau khi chuyển qua 1 ngày mới — vòng for đồng bộ, chạy hết từng item trước khi thực hiện các bước phía dưới (khác forEach nếu sau này callback có await)
          for (const itemOne of dataNeedResetPassDay) {
            if (allData?.dataSaveDb?.[itemOne?.tagId] != undefined) {
              allData.dataSaveDb[itemOne.tagId] = itemOne.value
              //  Chỗ reset data sử lý khi accumlation bị reset trên AMS
              // if (allDataBuffer?.[`${itemOne?.tagId}_reset`] != undefined) {
              //   allDataBuffer[`${itemOne.tagId}_reset`] = 0
              // }
              // Reset data buffer totalBefore ( tinh accmulation AMS)
              if (allDataBuffer?.[`${itemOne?.tagId}_totalBefore`] != undefined) {
                allDataBuffer[`${itemOne.tagId}_totalBefore`] = 0
              }
            }
            // xem lại có bỏ dc ko dính với accumulation có thể bị sai
            if (allDataBuffer?.[itemOne?.tagId] != undefined) {
              // đặc biệt chỉ có ở AMS ko reset tag tính tiết kiệm năng lượng
              if (!Array.isArray(allDataBuffer?.[itemOne?.tagId])) {
                // không phải array tính saving thì gán lại value
                allDataBuffer[itemOne.tagId] = itemOne.value
              }
            }
            // Có cấu hình reset là reset
            if (allData?.[itemOne?.tagId]) {
              allData[itemOne.tagId] = itemOne.value
            }
          }
          isNewDay = false
          // resettime về 0
          timeMoment = 0
          // cập nhật ngày mới
          startMoment = process.hrtime.bigint()
          // Reset counter khi chuyển ngày để đảm bảo save data đã reset
          time_save_db_count = 0
          today = currentDate
          runTickTime = false
        } else {
          time_save_db_count += 1
        }

        // XỬ LÝ EXPANDDATA VÀ SAVE - LUÔN CHẠY SAU KHI ĐÃ RESET (nếu chuyển ngày)
        // Đảm bảo data được reset trước khi xử lý và save vào ngày mới
        if (allData?.dataSaveDb?.connectMain && !isNewDay) {
          publishMessageMqtt(urlMqtt, JSON.stringify(flattenOneLevel(allData)))
          expandData.forEach((itemOne: any) => {
            //console.log('itemOne -HN -HN', itemOne)
            // Check kiểm tra biến status mất kết nổi trả về -2
            const dataCurren = allData?.dataSaveDb?.[itemOne?.tagId]
            if (dataCurren != undefined) {
              try {
                if (itemOne.type === 'Kpi') {
                  itemOne.value.forEach((itemTwo: any) => {
                    // Kiểm tra đúng sai
                    // Check Data nếu là áp tắt nguồn mở lại trong ngày
                    const check = eval(itemTwo.code.split('x').join(dataCurren.toString()))
                    // Skip và phần còn lại ở đâu là bằng true là 24h
                    if (itemTwo?.skip === false) {
                      if (check) {
                        // Check Data xem có chưa nếu áp mở nguồn lai data ngày đó đã có
                        if (allDataBuffer?.[itemTwo?.tagId + '_timeBefore'] !== undefined) {
                          allData.dataSaveDb[itemTwo.tagId] =
                            allDataBuffer[itemTwo?.tagId + '_timeBefore'] + (timeMoment - allDataBuffer[itemTwo?.tagId])
                        } else {
                          // allData.dataSaveDb[itemTwo.tagId] = 0
                          // allDataBuffer[itemTwo?.tagId] = 0
                          // allDataBuffer[itemTwo?.tagId + '_timeBefore'] = 0
                          // Mới chỉnh cho đúng
                          allData.dataSaveDb[itemTwo.tagId] = allData?.dataSaveDb?.[itemTwo.tagId] || 0
                          allDataBuffer[itemTwo?.tagId] = 0
                          allDataBuffer[itemTwo?.tagId + '_timeBefore'] = allData?.dataSaveDb?.[itemTwo.tagId] || 0
                        }
                      } else {
                        // nếu đều kiện ko đúng thì lưu biến thời gian allDataBuffer = thời gian hiện tại
                        allDataBuffer[itemTwo?.tagId] = timeMoment
                        allDataBuffer[itemTwo?.tagId + '_timeBefore'] = allData.dataSaveDb[itemTwo.tagId]
                      }
                    } else {
                      allData.dataSaveDb[itemTwo.tagId] =
                        itemOne.total -
                        itemOne.value.reduce((sum: number, valueOne: any) => {
                          // nếu skip = false thì lấy giá trị từ allData.dataSaveDb[valueOne.tagId], nếu undefined thì mặc định 0
                          const val = !valueOne.skip ? allData?.dataSaveDb?.[valueOne.tagId] || 0 : 0
                          return sum + val
                        }, 0)
                    }
                  })
                } else if (itemOne.type === 'Data') {
                  itemOne.value.forEach((itemTwo: any) => {
                    // Kiểm tra đúng sai
                    const check = eval(itemTwo.code.split('x').join(dataCurren.toString()))
                    if (dataCurren == 2 && itemTwo?.amsSaving == true) {
                      allDataBuffer[itemTwo?.tagId].push(
                        allData?.dataSaveDb?.[itemTwo?.nodeIdFlow] ? allData?.dataSaveDb?.[itemTwo?.nodeIdFlow] : 0
                      )
                      // Nếu mảng dài hơn 30 phần tử thì xóa phần tử đầu tiên
                      if (allDataBuffer[itemTwo?.tagId].length > 15) {
                        allDataBuffer[itemTwo?.tagId].shift()
                      }
                    }
                    if (check) {
                      if (allDataBuffer?.[itemTwo?.tagId]?.length > 1 && itemTwo?.amsSaving == true) {
                        // Tính toán trung bình lưu lượng tại thời điểm standby là bao nhiêu l/min
                        allDataBuffer[itemTwo?.tagId] = [
                          allDataBuffer?.[itemTwo?.tagId]?.reduce((sum: number, value: number) => sum + value, 0) /
                            allDataBuffer?.[itemTwo?.tagId]?.length
                        ]
                      }
                      // Nếu mới vào máy là trang thái standby luôn
                      if (allDataBuffer?.[itemTwo?.tagId]?.length == 0 && itemTwo?.amsSaving == true) {
                        allDataBuffer?.[itemTwo?.tagId].push(itemTwo?.flowStandby ? itemTwo.flowStandby : 0)
                        allDataBuffer[itemTwo?.tagId + '_time'] = 0
                        allDataBuffer[itemTwo?.tagId + '_timeBefore'] = timeMoment
                        // lưu giá trị trước đó để công thêm nếu áp đang chay khởi động lại vẫn còn giá trị trước đó
                        allDataBuffer[itemTwo?.tagId + '_before'] = allData?.dataSaveDb?.[itemTwo.tagId] || 0
                      }
                      if (itemTwo?.amsSaving == true && allDataBuffer?.[itemTwo?.tagId]?.length) {
                        allDataBuffer[itemTwo?.tagId + '_time'] =
                          timeMoment - allDataBuffer[itemTwo?.tagId + '_timeBefore']
                        // Giá trị khí tiết kiệm được
                        allData.dataSaveDb[itemTwo.tagId] =
                          allDataBuffer[itemTwo?.tagId][0] * allDataBuffer[itemTwo?.tagId + '_time'] +
                            allDataBuffer?.[itemTwo?.tagId + '_before'] || 0
                      }
                    } else {
                      // Mất kết nối status -2
                      allDataBuffer[itemTwo?.tagId + '_time'] = 0
                      allDataBuffer[itemTwo?.tagId + '_timeBefore'] = timeMoment
                      // lưu giá trị trước đó để công thêm nếu áp đang chay khởi động lại vẫn còn giá trị trước đó
                      allDataBuffer[itemTwo?.tagId + '_before'] = allData?.dataSaveDb?.[itemTwo.tagId] || 0
                    }
                  })
                }
              } catch (err) {
                console.log('err', err)
              }
            } else {
              console.log('itemOne?.tagId', itemOne?.tagId)
            }
          })
        } else {
          // khi mất kết nối send
          publishMessageMqtt(urlMqtt, JSON.stringify({}))
        }
        // HANDLE SAVE DB - CHẠY SAU KHI ĐÃ RESET VÀ XỬ LÝ EXPANDDATA
      } catch (err) {
        console.error('sendMqtt loop error:', err)
      } finally {
        if (!sendMqttStopped) {
          sendMqttTimeoutId = setTimeout(() => {
            void sendMqttLoopTick()
          }, cycleMainMs)
        }
      }
    }

    sendMqttTimeoutId = setTimeout(() => {
      void sendMqttLoopTick()
    }, cycleMainMs)

    sendMqttInterval = setInterval(async () => {
      // Đảm bảo data được reset (nếu chuyển ngày) trước khi save vào ngày mới
      if (!isNewDay) {
        if (!runTickTime) {
          // save data to db - Data đã được reset (nếu chuyển ngày) và xử lý expandData
          allData.dataSaveDb.timestamp = new Date()
          //console.log("timestamp", allData.dataSaveDb.timestamp)
          await saveDataDb(allData.dataSaveDb, param?._id)
        }
      }
    }, 60000)

    mqttClient.on('message', async (topic: any, message: any) => {
      if (topic === `${urlMqtt}/ctr`) {
        const data = JSON.parse(message)
        console.log('message', data)
        if (data.funct === 'disconnect') {
          await updateFileOpcUa(param?._id, 'delete')
          stopDeviceLoops()
          await cleanup(monitorData, subscription, session, clientOPCUA, `${urlMqtt}/ctr`)
          unregisterOpcUaSession(param?._id)
        } else if (data.funct === 'write') {
          // await updateFileOpcUa(param?._id, 'delete')
          // cleanup(monitorData, subscription, session, clientOPCUA, `${urlMqtt}/ctr`)
          // sendMqttStopped + clearTimeout(sendMqttTimeoutId) + clearInterval(sendMqttInterval)
        }
      }
    })

    allData.dataSaveDb.connectMain = true

    registerOpcUaSession(param?._id, {
      deviceId: param?._id,
      stop: stopDeviceLoops,
      cleanup: async () => {
        await cleanup(monitorData, subscription, session, clientOPCUA, `${urlMqtt}/ctr`)
        unregisterOpcUaSession(param?._id)
      }
    })

    return {
      message: 'OPC-UA Sever running',
      data: param?._id,
      code: 200
    }
  } catch {
    return {
      message: 'OPC-UA Sever running faild',
      data: null,
      code: 500
    }
  }
}

export default mainOPCUa
