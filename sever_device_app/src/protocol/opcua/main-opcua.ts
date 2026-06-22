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

    // true: đang chuyển ngày / shutdown — chặn OPC UA, tickTime, save DB, expand chạy ngoài
    let isResettingDay = false
    let timeMoment = 0
    let tickTimeTimeoutId: NodeJS.Timeout | null = null

    let startMoment = process.hrtime.bigint()

    function tickTime() {
      // Clear timeout cũ nếu có (tránh rò rỉ bộ nhớ)
      if (tickTimeTimeoutId) {
        clearTimeout(tickTimeTimeoutId)
        tickTimeTimeoutId = null
      }

      // Dừng cập nhật thời gian khi đang chuyển ngày hoặc shutdown
      if (isResettingDay) return

      const now = process.hrtime.bigint()
      const elapsedSeconds = Number(now - startMoment) / 1e9 // tính bằng giây
      const elapsedHours = elapsedSeconds / 3600 // đổi sang giờ
      //const elapsedHours = elapsedSeconds // đổi sang giờ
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
    const integTagIds = new Set<string>()

    // khởi tạo các data trước
    param?.dataDevice?.forEach((dataOne: any) => {
      dataOne.mappingI.forEach((dataNodeId: any) => {
        nodeIDInput.push({ ...dataNodeId, nameMachine: dataOne.name.en, _id: dataOne._id })
        if (dataNodeId?.integ) {
          integTagIds.add(String(dataNodeId.tagId))
        }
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

    const getIntegStoredTotal = (tagId: string, saveToDb: boolean): number => {
      const v = saveToDb ? allData?.dataSaveDb?.[tagId] : allData?.[tagId]
      return Number(v) || 0
    }

    const setIntegStoredTotal = (tagId: string, saveToDb: boolean, value: number) => {
      const rounded = roundTo(value, 2)
      if (saveToDb) {
        allData.dataSaveDb[tagId] = rounded
      } else {
        allData[tagId] = rounded
      }
      allDataBuffer[tagId + '_totalBefore'] = rounded
    }

    /** Tích lũy counter PLC (integ): lần đầu, tăng bình thường, reset counter, bỏ qua 0 tạm sau mất nguồn */
    const updateIntegAccumulation = (tagId: string, result: number, saveToDb: boolean) => {
      const noResetKey = `${tagId}_noReset`
      const prevNoReset = allDataBuffer[noResetKey]
      const prevNoResetNum = prevNoReset === undefined ? undefined : Number(prevNoReset)

      // Sau mất nguồn PLC hay gửi 0 rồi mới về giá trị thật — không ghi đè mốc/tổng
      if (result <= 0) {
        if (prevNoResetNum !== undefined && prevNoResetNum > 0) {
          return
        }
        if (prevNoReset === undefined) {
          return
        }
      }

      if (prevNoReset === undefined) {
        const base =
          allDataBuffer[tagId + '_totalBefore'] !== undefined
            ? Number(allDataBuffer[tagId + '_totalBefore']) || 0
            : getIntegStoredTotal(tagId, saveToDb)
        allDataBuffer[noResetKey] = result
        setIntegStoredTotal(tagId, saveToDb, base)
        return
      }

      const delta = result - Number(prevNoReset)

      if (delta <= 0) {
        const currentTotal = getIntegStoredTotal(tagId, saveToDb)
        // Chỉ cập nhật mốc khi PLC thật sự reset (result > 0), tránh gắn noReset = 0 tạm
        if (result > 0) {
          allDataBuffer[noResetKey] = result
        }
        setIntegStoredTotal(tagId, saveToDb, currentTotal)
        return
      }

      const base =
        allDataBuffer[tagId + '_totalBefore'] !== undefined
          ? Number(allDataBuffer[tagId + '_totalBefore']) || 0
          : getIntegStoredTotal(tagId, saveToDb)
      setIntegStoredTotal(tagId, saveToDb, base + delta)
      allDataBuffer[noResetKey] = result
    }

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
          // Không ghi/tính từ OPC UA khi đang reset chuyển ngày
          if (isResettingDay) return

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
          if (tagId !== 'unknown' && dataValue?.value?.value !== undefined) {
            //const result = evaluate(datahandle[index].handle, { x: dataValue.value.value })
            // check scope and deferend data input
            const checkInput = eval(datahandle[index].code.split('x').join(dataValue?.value?.value?.toString()))
            //console.log('checkInput', checkInput)
            //console.log('dataValue.value.value', dataValue.value.value)
            if (checkInput) {
              const result = roundTo(
                eval(datahandle[index].handle.split('x').join(dataValue.value.value.toString())),
                2 // datahandle[index].decimals
              )
              //console.log('result', result)
              // check data có phải dang tính tổng ko
              if (datahandle[index].integ) {
                updateIntegAccumulation(tagId, result, !!datahandle[index]?.saveDb)
              } else {
                if (datahandle[index]?.saveDb) {
                  allData.dataSaveDb[tagId] = result
                } else {
                  allData[tagId] = result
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
      isResettingDay = true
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

    /** Bước 1: reset data/buffer theo config khi sang ngày mới */
    function resetDataForNewDay() {
      for (const itemOne of dataNeedResetPassDay) {
        if (allData?.dataSaveDb?.[itemOne?.tagId] != undefined) {
          allData.dataSaveDb[itemOne.tagId] = itemOne.value
          if (allDataBuffer?.[`${itemOne?.tagId}_totalBefore`] != undefined) {
            allDataBuffer[`${itemOne.tagId}_totalBefore`] = 0
          }
        }
        if (allDataBuffer?.[itemOne?.tagId] != undefined) {
          if (!Array.isArray(allDataBuffer?.[itemOne?.tagId])) {
            allDataBuffer[itemOne.tagId] = itemOne.value
          }
        }
        if (allData?.[itemOne?.tagId]) {
          allData[itemOne.tagId] = itemOne.value
        }
      }

      for (const tagId of integTagIds) {
        const hasDailyReset = dataNeedResetPassDay.some((d) => d.tagId === tagId)
        if (!hasDailyReset) continue
        delete allDataBuffer[`${tagId}_noReset`]
        allDataBuffer[tagId + '_totalBefore'] = allData?.dataSaveDb?.[tagId] ?? 0
      }

      timeMoment = 0
      startMoment = process.hrtime.bigint()
      time_save_db_count = 0
      isResettingDay = false
    }

    // setInterval(async () => {
    //   isResettingDay = true
    //   resetDataForNewDay()
    // }, 60000)

    /** Bước 2: expandData + publish MQTT */
    function processExpandDataAndPublish() {
      if (allData?.dataSaveDb?.connectMain && !isResettingDay) {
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
                    const flowValue = Number(allData?.dataSaveDb?.[itemTwo?.nodeIdFlow]) || 0
                    if (flowValue !== 0) {
                      allDataBuffer[itemTwo?.tagId].push(flowValue)
                      if (allDataBuffer[itemTwo?.tagId].length > 9) {
                        allDataBuffer[itemTwo?.tagId].shift()
                      }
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
        publishMessageMqtt(urlMqtt, JSON.stringify({}))
      }
    }

    async function sendMqttLoopTick() {
      if (sendMqttStopped) return
      try {
        //console.log('allData', allData)
        //console.log('allDataBuffer', allDataBuffer)

        const currentDate = getDate()
        const dayChanged = today !== currentDate

        if (dayChanged) {
          console.log(`🔄 Chuyển ngày: ${today} → ${currentDate}`)
          isResettingDay = true

          // Bước 1: chỉ reset — OPC UA / tickTime / save DB bị chặn
          resetDataForNewDay()
          today = currentDate

          // Bước 2: expand + MQTT trên data đã reset (vẫn giữ isResettingDay)
          processExpandDataAndPublish()
        } else {
          time_save_db_count += 1
          processExpandDataAndPublish()
        }
      } catch (err) {
        console.error('sendMqtt loop error:', err)
        isResettingDay = false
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
      if (isResettingDay) return
      allData.dataSaveDb.timestamp = new Date()
      await saveDataDb(allData.dataSaveDb, param?._id)
    }, param?.cycle?.saveDb ?? 60000)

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
