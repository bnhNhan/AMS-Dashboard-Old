// import {
//   OPCUAClient,
//   MessageSecurityMode,
//   SecurityPolicy,
//   AttributeIds,
//   DataValue,
//   ClientSession,
//   UserIdentityInfo
// } from 'node-opcua'

// interface ServerConnection {
//   endpointUrl: string
//   session?: ClientSession
//   subscription?: any
// }

// class OpcUaMultiClient {
//   private client: OPCUAClient
//   private connections: Map<string, ServerConnection>
//   private isConnected: boolean

//   constructor() {
//     this.client = OPCUAClient.create({
//       endpointMustExist: false,
//       securityMode: MessageSecurityMode.None,
//       securityPolicy: SecurityPolicy.None,
//       connectionStrategy: {
//         initialDelay: 1000,
//         maxRetry: 3
//       }
//     })
//     this.connections = new Map()
//     this.isConnected = false
//   }

//   public async addServer(endpointUrl: string): Promise<void> {
//     if (!this.connections.has(endpointUrl)) {
//       this.connections.set(endpointUrl, { endpointUrl })
//       console.log(`Server ${endpointUrl} added to connection pool`)
//     }
//   }

//   public async connectToAll(): Promise<void> {
//     if (this.isConnected) {
//       console.log('Client is already connected')
//       return
//     }

//     try {
//       // Kết nối client chung
//       await this.client.connect(this.connections.keys().next().value)
//       this.isConnected = true
//       console.log('Main client connection established')

//       // Tạo session cho từng server
//       for (const [endpointUrl, connection] of this.connections) {
//         try {
//           connection.session = await this.client.createSession({
//             endpointUrl: endpointUrl
//           })
//           console.log(`Session created for ${endpointUrl}`)
//         } catch (err) {
//           console.error(`Failed to create session for ${endpointUrl}:`, err)
//         }
//       }
//     } catch (err) {
//       console.error('Failed to establish main connection:', err)
//       throw err
//     }
//   }

//   public async readValue(endpointUrl: string, nodeId: string): Promise<DataValue> {
//     const connection = this.connections.get(endpointUrl)
//     if (!connection || !connection.session) {
//       throw new Error(`No active session for ${endpointUrl}`)
//     }

//     try {
//       const dataValue = await connection.session.read({
//         nodeId: nodeId,
//         attributeId: AttributeIds.Value
//       })
//       return dataValue
//     } catch (err) {
//       console.error(`Error reading from ${endpointUrl}:`, err)
//       throw err
//     }
//   }

//   public async monitorNode(
//     endpointUrl: string,
//     nodeId: string,
//     callback: (dataValue: DataValue) => void
//   ): Promise<void> {
//     const connection = this.connections.get(endpointUrl)
//     if (!connection || !connection.session) {
//       throw new Error(`No active session for ${endpointUrl}`)
//     }

//     try {
//       const subscription = await connection.session.createSubscription({
//         requestedPublishingInterval: 1000,
//         requestedLifetimeCount: 100,
//         requestedMaxKeepAliveCount: 10,
//         maxNotificationsPerPublish: 100,
//         publishingEnabled: true,
//         priority: 10
//       })

//       const monitoredItem = await subscription.monitor(
//         {
//           nodeId: nodeId,
//           attributeId: AttributeIds.Value
//         },
//         {
//           samplingInterval: 100,
//           discardOldest: true,
//           queueSize: 10
//         }
//       )

//       monitoredItem.on('changed', callback)
//       connection.subscription = subscription
//     } catch (err) {
//       console.error(`Error monitoring node on ${endpointUrl}:`, err)
//       throw err
//     }
//   }

//   public async disconnectAll(): Promise<void> {
//     for (const [endpointUrl, connection] of this.connections) {
//       try {
//         if (connection.subscription) {
//           await connection.subscription.terminate()
//         }
//         if (connection.session) {
//           await connection.session.close()
//         }
//         console.log(`Disconnected from ${endpointUrl}`)
//       } catch (err) {
//         console.error(`Error disconnecting from ${endpointUrl}:`, err)
//       }
//     }

//     if (this.isConnected) {
//       await this.client.disconnect()
//       this.isConnected = false
//       console.log('Main client disconnected')
//     }

//     this.connections.clear()
//   }
// }

// // Sử dụng lớp OpcUaMultiClient
// async function main() {
//   const multiClient = new OpcUaMultiClient()

//   try {
//     // Thêm các server cần kết nối
//     await multiClient.addServer('opc.tcp://server1.example.com:4840')
//     await multiClient.addServer('opc.tcp://server2.example.com:4840')

//     // Kết nối đến tất cả server
//     await multiClient.connectToAll()

//     // Đọc giá trị từ server 1
//     const server1Value = await multiClient.readValue('opc.tcp://server1.example.com:4840', 'ns=2;s=MyVariable1')
//     console.log('Server 1 value:', server1Value.toString())

//     // Đọc giá trị từ server 2
//     const server2Value = await multiClient.readValue('opc.tcp://server2.example.com:4840', 'ns=2;s=MyVariable2')
//     console.log('Server 2 value:', server2Value.toString())

//     // Theo dõi thay đổi trên server 1
//     await multiClient.monitorNode('opc.tcp://server1.example.com:4840', 'ns=2;s=MyVariable1', (dataValue) => {
//       console.log('Server 1 - Value changed:', dataValue.value.toString())
//     })

//     // Giữ kết nối trong 30 giây
//     await new Promise((resolve) => setTimeout(resolve, 30000))
//   } catch (err) {
//     console.error('Main error:', err)
//   } finally {
//     await multiClient.disconnectAll()
//   }
// }

// main().catch((err) => console.error(err))
