import mqtt from 'mqtt'
import configData from '../../util/setting'

class MQTTClient {
  private static instance: MQTTClient
  private client: mqtt.MqttClient | null = null
  private brokerUrl: string
  //private username: string
  //private password: string

  private constructor() {
    // Cho phép cấu hình broker qua biến môi trường, mặc định localhost
    //this.brokerUrl = process.env.MQTT_BROKER_URL || 'mqtt://127.0.0.1:1883'
    this.brokerUrl = `${configData.mqttBrokerUrl.protocol}://${configData.mqttBrokerUrl.host}:${configData.mqttBrokerUrl.port}`
    //this.username = configData.mqttBrokerUrl.username
    //this.password = configData.mqttBrokerUrl.password
  }

  public static getInstance(): MQTTClient {
    if (!MQTTClient.instance) {
      MQTTClient.instance = new MQTTClient()
    }
    return MQTTClient.instance
  }

  public async connect(): Promise<mqtt.MqttClient> {
    if (!this.client) {
      const options: mqtt.IClientOptions = {
        //username: this.username,
        //password: this.password,
        reconnectPeriod: 5000, // Try reconnecting every 5 seconds
        connectTimeout: 30 * 1000 // 30 seconds timeout
      }

      this.client = mqtt.connect(this.brokerUrl, options)

      this.client.on('connect', () => {
        console.log('✅ Connected to MQTT broker')
      })

      this.client.on('error', (err) => {
        console.error('❌ MQTT error:', err)
      })

      this.client.on('close', () => {
        console.log('🔌 MQTT connection closed')
        this.client = null
      })
    }
    return this.client
  }

  public getClient(): mqtt.MqttClient {
    if (!this.client) {
      throw new Error('MQTT client is not connected')
    }
    return this.client
  }

  public async disconnect(): Promise<void> {
    if (this.client) {
      await new Promise<void>((resolve) => {
        this.client?.end(false, {}, () => {
          this.client = null
          resolve()
        })
      })
    }
  }
}

// Hàm publish message
async function publishMessageMqtt(topic: string, message: string) {
  const mqttClient = MQTTClient.getInstance()
  const client = await mqttClient.connect()

  return new Promise<{ topic: string; message: string }>((resolve, reject) => {
    client.publish(topic, message, (err) => {
      if (err) {
        console.error('❌ Publish error:', err)
        reject(err)
      } else {
        console.log(`✅ Published to ${topic}: ${message}`)
        resolve({ topic, message })
      }
    })
  })
}

// Hàm subscribe topic
async function subscribeToTopicMqtt(topic: string) {
  const mqttClient = MQTTClient.getInstance()
  const client = await mqttClient.connect()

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

// Hàm unsubscribe topic
async function unsubscribeFromTopicMqtt(topic: string) {
  const mqttClient = MQTTClient.getInstance()
  const client = await mqttClient.connect()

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

// Hàm ngắt kết nối toàn cục nếu cần
async function disconnectMQTT() {
  const mqttClient = MQTTClient.getInstance()
  await mqttClient.disconnect()
}

export { publishMessageMqtt, subscribeToTopicMqtt, unsubscribeFromTopicMqtt, disconnectMQTT, MQTTClient }
