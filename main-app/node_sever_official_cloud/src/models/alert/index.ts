import { ObjectId } from 'mongodb'

// MongoDB Document (alerts)
// const a = {
//   _id: ObjectId,
//   deviceId: 'DEVICE_001', // ID thiết bị phát sinh cảnh báo
//   sensor: 'temperature', // Tên cảm biến
//   type: 'threshold_exceeded', // Loại cảnh báo
//   message: 'Nhiệt độ vượt quá 80°C',
//   value: 85.2, // Giá trị thực tế
//   threshold: 80, // Ngưỡng sinh cảnh báo
//   unit: '°C',

//   severity: 'high', // low | medium | high | critical
//   status: 'new', // new | acknowledged | resolved | ignored

//   timestamp: ISODate('2025-08-08T08:00:00Z'), // Thời điểm phát sinh
//   acknowledgedAt: ISODate | null,
//   resolvedAt: ISODate | null,
//   ignoredAt: ISODate | null,

//   acknowledgedBy: ObjectId | null, // User ID
//   resolvedBy: ObjectId | null, // User ID
//   createdBy: 'system' | ObjectId, // Nếu cảnh báo do user nhập tay

//   location: {
//     area: 'Khu vực A',
//     lat: 10.12345,
//     lon: 106.12345
//   },

//   tags: ['factory-1', 'area-a', 'temperature'],

//   history: [
//     // Lịch sử xử lý
//     {
//       action: 'acknowledged', // acknowledged | resolved | ignored | comment
//       userId: ObjectId,
//       timestamp: ISODate,
//       comment: 'Đã xác minh'
//     },
//     {
//       action: 'resolved',
//       userId: ObjectId,
//       timestamp: ISODate,
//       comment: 'Đã thay quạt làm mát'
//     }
//   ]
// }
