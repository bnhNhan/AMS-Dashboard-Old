// import {
//   OPCUAClientOptions,
//   UserIdentityInfo,
//   CreateSubscriptionRequestOptions,
//   ReadValueIdOptions,
//   MonitoringParametersOptions,
//   TimestampsToReturn,
//   MessageSecurityMode,
//   SecurityPolicy,
//   OPCUACertificateManager,
//   UserTokenType,
//   NumericRange,
//   AttributeIds
// } from 'node-opcua'

// export interface Typeconnect {
//   ip: string
//   port: number
//   protocol: string
// }
// export interface TypePamram {
//   OPCUAClient: OPCUAClientOptions
//   connect: Typeconnect
//   createSession: UserIdentityInfo
//   createSubscription2?: CreateSubscriptionRequestOptions
//   monitorItems?: {
//     itemsToMonitor: ReadValueIdOptions[]
//     requestedParameters: MonitoringParametersOptions
//     timestampsToReturn: TimestampsToReturn
//   }
// }

// const dataOPCua = {
//   OPCUAClient: {
//     requestedSessionTimeout: 60000,
//     endpoint_must_exist: true,
//     endpointMustExist: true,
//     dataTypeExtractStrategy: 0,
//     applicationName: 'string',
//     applicationUri: 'string',
//     connectionStrategy: {
//       maxRetry: 0,
//       initialDelay: 0,
//       maxDelay: 0,
//       randomisationFactor: 0
//     },
//     tokenRenewalInterval: 'number',
//     keepPendingSessionsOnDisconnect: 'boolean',
//     serverCertificate: Buffer,
//     defaultSecureTokenLifetime: 'number',
//     securityMode: MessageSecurityMode,
//     securityPolicy: SecurityPolicy,
//     clientCertificateManager: OPCUACertificateManager,
//     clientName: 'string',
//     discoveryUrl: 'string',
//     connect: {
//       ip: '192.168.1.22',
//       port: 4840,
//       protocol: 'tcp.opc'
//     },
//     createSession: {
//       type: UserTokenType.UserName,
//       userName: 'string',
//       password: 'string'
//     },
//     createSubscription2: {
//       //requestHeader?: RequestHeaderOptions;
//       requestedPublishingInterval: 1000,
//       requestedLifetimeCount: 10,
//       requestedMaxKeepAliveCount: 10,
//       maxNotificationsPerPublish: 10,
//       publishingEnabled: 10,
//       priority: 10
//     },
//     monitorItems: {
//       itemsToMonitor: {
//         nodeId: 'string', // string | NodeId | number | null,
//         attributeId: 10,
//         indexRange: { type: 2, value: [0, 2] } // new NumericRange('0:2')
//         //dataEncoding?: (QualifiedNameLike | null);
//       },
//       requestedParameters: {
//         //clientHandle?: UInt32;
//         samplingInterval: 10,
//         //filter?: (ExtensionObject | null);
//         queueSize: 10,
//         discardOldest: true
//       },
//       timestampsToReturn: 0
//     }
//   }
// }

// const dataOPCua = {
//   OPCUAClient: {
//     requestedSessionTimeout: 30 * 60 * 1000,
//     //endpoint_must_exist: false,
//     endpointMustExist: false,
//     //dataTypeExtractStrategy: 0,
//     //applicationName: 'hieunhan',
//     //applicationUri: 'hieunhan',
//     connectionStrategy: {
//       maxRetry: 1, // Thử lại tối đa 5 lần
//       initialDelay: 1000, // Bắt đầu retry sau 1 giây
//       maxDelay: 5000, // Giãn cách tối đa là 5 giây
//       randomisationFactor: 0.2 // Random 20% để tránh trùng lặp khi retry
//     },
//     //tokenRenewalInterval: 'number',
//     //keepPendingSessionsOnDisconnect: 'boolean',
//     //serverCertificate: Buffer,
//     //defaultSecureTokenLifetime: 'number',
//     securityMode: 'None',
//     securityPolicy: 'None'
//     //clientCertificateManager: OPCUACertificateManager,
//     //clientName: 'nhan'
//     //discoveryUrl: 'string',
//   },
//   connect: {
//     ip: '192.168.1.21',
//     port: 4840,
//     protocol: 'opc.tcp'
//   },
//   createSession: {
//     type: 1,
//     userName: 'admin',
//     password: 'admin'
//   },
//   createSubscription2: {
//     requestedPublishingInterval: 1000, // 1 giây gửi dữ liệu 1 lần
//     requestedLifetimeCount: 100, // Subscription sẽ tồn tại nếu không bị timeout trong 100 lần
//     requestedMaxKeepAliveCount: 10, // Mỗi 10 lần không có thay đổi -> gửi gói keep-alive
//     maxNotificationsPerPublish: 100, // Tối đa 100 giá trị mỗi lần publish
//     publishingEnabled: true, // Cho phép gửi dữ liệu
//     priority: 1 // Mức ưu tiên thấp
//   },
//   monitorItems: {
//     itemsToMonitor: [
//       {
//         nodeId: 'ns=3;i=16844288', // string | NodeId | number | null,
//         attributeId: 13
//         //indexRange: new NumericRange([0, 400]) // new NumericRange('0:2') { type: 2, value: [0, 2] }
//         //dataEncoding?: (QualifiedNameLike | null);
//       }
//     ],
//     requestedParameters: {
//       //clientHandle?: UInt32;
//       samplingInterval: 1000,
//       //filter?: (ExtensionObject | null);
//       queueSize: 10,
//       discardOldest: true
//     },
//     timestampsToReturn: 0
//   }
// }
