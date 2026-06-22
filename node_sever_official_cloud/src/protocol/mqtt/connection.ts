import mqtt from 'mqtt'
import configData from '../../config.json'

let mqttClient: mqtt.MqttClient | null = null

// http://localhost:18083/
// admin anhNhankgg101

const brokerUrl = `${configData.brokerMqtt.protocol}://${configData.brokerMqtt.host}:${configData.brokerMqtt.port}`

const connectMQTT = async (): Promise<mqtt.MqttClient> => {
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
}

const publishMessageMqtt = async (topic: string, message: string) => {
  const client = await connectMQTT()

  return new Promise<{ topic: string; message: string }>((resolve, reject) => {
    client.publish(topic, message, (err) => {
      if (err) {
        console.error('❌ Publish error:', err)
        reject(err)
      } else {
        //console.log(`✅ Published to ${topic}: ${message}`)
        resolve({ topic, message })
      }
    })
  })
}

const subscribeToTopicMqtt = async (topic: string) => {
  const client = await connectMQTT()

  return new Promise<{ topic: string }>((resolve, reject) => {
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
}

const unsubscribeFromTopicMqtt = async (topic: string) => {
  const client = await connectMQTT()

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
  if (mqttClient) {
    await new Promise<void>((resolve) => {
      mqttClient!.end(false, {}, () => {
        console.log('🛑 MQTT client disconnected')
        mqttClient = null
        resolve()
      })
    })
  }
}

export { connectMQTT, publishMessageMqtt, subscribeToTopicMqtt, unsubscribeFromTopicMqtt, disconnectMQTT }
