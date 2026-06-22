import {
  OPCUAClient,
  MessageSecurityMode,
  SecurityPolicy,
  OPCUAClientOptions,
  OPCUACertificateManager
} from 'node-opcua'

//import { OPCUACertificateManager } from 'node-opcua-certificate-manager'

// export interface TypeOPCUAClientCreate {
//   endpointMustExist: boolean // Nếu true, client sẽ từ chối kết nối nếu endpoint không tồn tại (mặc định: false).
//   securityMode: string
//   securityPolicy: string
//   //certificateFile?: string | Buffer // Cho phép cả string (path) và Buffer
//   //privateKeyFile?: string | Buffer // './certificates/client_cert.pem' // Đường dẫn chứng chỉ
//   //serverCertificate?: string | Buffer // './certificates/server_cert.der' // Chứng chỉ server (nếu cần)
//   defaultSecureTokenLifetime?: number // 300000 // Thời gian sống token (ms) - 5 phút
//   requestedSessionTimeout?: number // 	Thời gian timeout session (ms). Mặc định: 60000 (1 phút)
//   clientName?: string
//   applicationName?: string
//   // --- Connection Strategy ---
//   connectionStrategy?: {
//     initialDelay?: number // 1000 Thời gian chờ trước khi retry (ms)
//     maxRetry?: number // 5 Số lần thử kết nối tối đa
//     maxDelay?: number // 30000  Thời gian chờ tối đa giữa các lần retry (ms)
//     randomisationFactor?: number // 0.5 Độ ngẫu nhiên của retry delay (0-1)
//   }
//   // --- Session Options ---
//   keepSessionAlive?: boolean
//   keepPendingSessionsOnDisconnect?: boolean // false Giữ session đang chờ nếu mất kết nối
//   sessionTimeout?: number // 60000 Timeout khi tạo session (ms)
//   // --- Network Options ---
//   connectionTimeout?: number // 10000 Timeout kết nối TCP (ms)
//   keepAliveInterval?: number // 5000 Khoảng thời gian gửi KeepAlive (ms)
//   maxMessageSize?: number // 4194304 Kích thước message tối đa (bytes)
//   maxChunkCount?: number // 1000 Số lượng chunk tối đa cho 1 message
//   // --- Advanced Options ---
//   alternateHostname?: string // 'myhost' Hostname thay thế (nếu server kiểm tra)
//   disableDiscovery?: boolean // false Tắt cơ chế discovery endpoint
//   disableReconnect?: boolean // false Tắt tự động kết nối lại
//   //clientCertificateManager?: CertificateManager // null Custom certificate manager
// }

export interface Typeconnect {
  ip: string
  port: number
  protocol: string
}

// interface TypeSubscription {
//   requestedPublishingInterval?: number // Chu kỳ gửi dữ liệu (ms)
//   requestedLifetimeCount?: number // Số chu kỳ trước khi Subscription bị xóa nếu không được làm mới
//   requestedMaxKeepAliveCount?: number // Bao nhiêu chu kỳ im lặng trước khi gửi KeepAlive
//   maxNotificationsPerPublish?: number // Giới hạn số thông báo mỗi lần publish
//   publishingEnabled?: boolean // Bật/tắt gửi dữ liệu
//   priority?: number // Ưu tiên subscription (0–255)
//   publishingInterval?: number // Alias của requestedPublishingInterval (ít dùng)
//   lifetimeCount?: number // Alias của requestedLifetimeCount (ít dùng)
//   keepAliveCount?: number // Alias của requestedMaxKeepAliveCount (ít dùng)
// }

// const isPkg = typeof process.pkg !== 'undefined';

// const rootFolder = isPkg
//   ? path.join(process.cwd(), 'certificates/PKI') // runtime path
//   : path.join(__dirname, '../certificates/PKI'); // dev path

const connectOPCUaServer = async (dataOPCUAClient: OPCUAClientOptions, dataConnect: Typeconnect) => {
  try {
    const myCertificateManager = new OPCUACertificateManager({
      //rootFolder: './certs/client',
      rootFolder: 'certificates/PKI',
      //name: 'pki',
      automaticallyAcceptUnknownCertificate: true
      //untrustUnknownCertificate: false
    })

    //console.log('myCertificateManager', myCertificateManager)
    const clientOPCUA = await OPCUAClient.create({
      ...dataOPCUAClient,
      securityMode: MessageSecurityMode[dataOPCUAClient.securityMode as keyof typeof MessageSecurityMode],
      securityPolicy: SecurityPolicy[dataOPCUAClient.securityPolicy as keyof typeof SecurityPolicy],
      clientCertificateManager: myCertificateManager
      // securityMode: MessageSecurityMode.None,
      // securityPolicy: SecurityPolicy.None,
      // requestedSessionTimeout: 30 * 60 * 1000,
      // endpointMustExist: false,
      // connectionStrategy: {
      //   maxRetry: 3, // Thử lại tối đa 5 lần
      //   initialDelay: 1000, // Bắt đầu retry sau 1 giây
      //   maxDelay: 5000, // Giãn cách tối đa là 5 giây
      //   randomisationFactor: 0.2 // Random 20% để tránh trùng lặp khi retry
      // }
    })
    await clientOPCUA.connect(`${dataConnect.protocol}://${dataConnect.ip}:${dataConnect.port}`)
    return clientOPCUA
  } catch {
    return null
  }
}

export default connectOPCUaServer
