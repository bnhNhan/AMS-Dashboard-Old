import mqtt from 'mqtt'
import configData from '../../utils/setting'

let mqttClient: mqtt.MqttClient | null = null

function canUseMqttClient(client: mqtt.MqttClient | null): client is mqtt.MqttClient {
  return !!client && client.connected && !client.disconnecting
}

// http://localhost:18083/
// admin anhNhankgg101

const brokerUrl = `${configData.brokerMqtt.protocol}://${configData.brokerMqtt.host}:${configData.brokerMqtt.port}/mqtt`
console.log('brokerUrl', brokerUrl)

const connectMQTT = async (): Promise<mqtt.MqttClient> => {
  try {
    if (!mqttClient) {
      const options: mqtt.IClientOptions = {
        // username: configData.mqttBrokerUrl.username,
        // password: configData.mqttBrokerUrl.password,
        reconnectPeriod: 5000,
        connectTimeout: 30 * 1000
      }

      mqttClient = mqtt.connect(brokerUrl, options)

      mqttClient.on('connect', () => {
        console.log('✅ Connected to MQTT broker')
      })

      mqttClient.on('error', (err) => {
        console.error('❌ MQTT error:', err)
      })

      mqttClient.on('close', () => {
        console.log('🔌 MQTT connection closed')
        mqttClient = null
        //process.exit(1)
      })
      // Đợi cho đến khi kết nối hoàn tất
      await new Promise<void>((resolve) => {
        mqttClient!.once('connect', (packet: mqtt.IConnackPacket) => {
          // Bạn có thể xử lý packet nếu cần
          resolve()
        })
      })
    }
    return mqttClient
  } catch (error) {
    return null as any
  }
}

const publishMessageMqtt = async (
  topic: string,
  message: string,
  qos: 0 | 1 | 2 = 0 // mặc định QoS = 0
) => {
  const client = await connectMQTT()
  if (!canUseMqttClient(client)) {
    console.log('ℹ️ MQTT client not ready for publish, skip')
    return null
  }

  return client
    ? new Promise<{ topic: string; message: string; qos: number }>((resolve, reject) => {
        client.publish(topic, message, { qos }, (err) => {
          if (err) {
            console.error('❌ Publish error:', err)
            reject(err)
          } else {
            //console.log(`✅ Published to ${topic} (QoS ${qos}):`, JSON.parse(message))
            resolve({ topic, message, qos })
          }
        })
      })
    : null
}

const subscribeToTopicMqtt = async (topic: string) => {
  const client = await connectMQTT()
  if (!canUseMqttClient(client)) {
    console.log('ℹ️ MQTT client not ready for subscribe, skip')
    return null
  }

  return client
    ? new Promise<{ topic: string }>((resolve, reject) => {
        client.subscribe(topic, (err) => {
          if (err) {
            console.error('❌ Subscribe error:', err)
            reject(err)
          } else {
            console.log(`✅ Subscribed to ${topic}`)
            resolve({ topic })
          }
        })
      })
    : null
}

const unsubscribeFromTopicMqtt = async (topic: string) => {
  if (!canUseMqttClient(mqttClient)) {
    console.log('ℹ️ MQTT client not ready for unsubscribe, skip')
    return null
  }

  const client = mqttClient

  return new Promise<{ topic: string }>((resolve, reject) => {
    client.unsubscribe(topic, (err) => {
      if (err) {
        console.error('❌ Unsubscribe error:', err)
        reject(err)
      } else {
        console.log(`✅ Unsubscribed from ${topic}`)
        resolve({ topic })
      }
    })
  })
}

const disconnectMQTT = async (): Promise<void> => {
  if (!mqttClient) {
    console.log('ℹ️ MQTT client is not connected, skip disconnect')
    return
  }

  if (mqttClient.disconnecting) {
    console.log('ℹ️ MQTT client is disconnecting, skip disconnect')
    return
  }

  if (mqttClient.connected) {
    // chỉ ngắt khi đang kết nối
    await new Promise<void>((resolve) => {
      mqttClient!.end(false, {}, () => {
        console.log('🛑 MQTT client disconnected')
        mqttClient = null
        resolve()
      })
    })
  } else {
    console.log('ℹ️ MQTT client is not connected, skip disconnect')
  }
}

export { connectMQTT, publishMessageMqtt, subscribeToTopicMqtt, unsubscribeFromTopicMqtt, disconnectMQTT }
