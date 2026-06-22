// const data = [
//   {
//     _id: '685e1664bd2a38c96aecd9ab',
//     title: {
//       vn: 'Khu 1',
//       en: 'Arae 1',
//       jp: 'Khu 1'
//     },
//     devices: [
//       {
//         _id: '685e6ddb09dffc06dd5fce2f',
//         name: 'Exw1',
//         productId: '21321',
//         img: '',
//         protocol: 'opc-ua',
//         setting: {
//           OPCUAClient: {
//             requestedSessionTimeout: 1800000,
//             endpointMustExist: false,
//             connectionStrategy: {
//               maxRetry: 3,
//               initialDelay: 1000,
//               maxDelay: 10000,
//               randomisationFactor: 0.5
//             },
//             securityMode: 1,
//             securityPolicy: 'None'
//           },
//           connect: {
//             ip: '192.168.1.21',
//             port: '4840',
//             protocol: 'opc.tcp'
//           },
//           createSession: {
//             type: 1,
//             userName: 'admin',
//             password: 'admin'
//           },
//           createSubscription2: {
//             requestedPublishingInterval: 1000,
//             requestedLifetimeCount: 100,
//             requestedMaxKeepAliveCount: 10,
//             maxNotificationsPerPublish: 100,
//             publishingEnabled: false,
//             priority: 1
//           }
//         },
//         dataDevice: [
//           {
//             _id: '685e6ddb09dffc06dd5fce30',
//             subname: {
//               en: 'Machine',
//               vn: 'Máy',
//               jp: 'Máy'
//             },
//             name: {
//               en: 'CNC',
//               vn: 'CNC',
//               jp: 'CNC'
//             },
//             saveDb: false,
//             img: '',
//             index: 0,
//             mappingI: [
//               {
//                 nodeId: 'ns=3;i=16844544',
//                 displayName: 'AMS00_PF3A_Pressure',
//                 attributeId: 13,
//                 default: 0,
//                 index: 0,
//                 name: {
//                   en: 'Pressure',
//                   vn: 'Áp suất',
//                   jp: 'Áp suất'
//                 },
//                 saveDb: true,
//                 type: 'SINT16',
//                 newType: 'SINT16',
//                 unit: {
//                   index: 0,
//                   call: 'mpa',
//                   lable: 'Pressure (MPa)'
//                 },
//                 handle: 'x*1',
//                 integration: 'Keep'
//               },
//               {
//                 nodeId: 'ns=3;i=16844288',
//                 displayName: 'AMS00_PF3A_Temperature',
//                 attributeId: 13,
//                 default: 0,
//                 index: 1,
//                 name: {
//                   en: 'Temperature',
//                   vn: 'Nhiệt độ',
//                   jp: 'Nhiệt độ'
//                 },
//                 saveDb: true,
//                 type: 'UINT16',
//                 newType: 'UINT16',
//                 unit: {
//                   index: 0,
//                   call: 'mpa',
//                   lable: 'Pressure (MPa)'
//                 },
//                 handle: 'x*1',
//                 integration: 'Keep'
//               }
//             ],
//             activeLog: false,
//             deviceId: '685e6ddb09dffc06dd5fce2f'
//           },
//           {
//             _id: '685e6ddb09dffc06dd5fce31',
//             subname: {
//               en: 'Machine',
//               vn: 'Máy',
//               jp: 'Máy'
//             },
//             name: {
//               en: 'CNC 1',
//               vn: 'CNC 1',
//               jp: 'CNC 1'
//             },
//             saveDb: false,
//             img: '',
//             index: 1,
//             mappingI: [
//               {
//                 nodeId: 'ns=3;i=16844544',
//                 displayName: 'AMS00_PF3A_Pressure',
//                 attributeId: 13,
//                 default: 0,
//                 index: 0,
//                 name: {
//                   en: 'Pressure',
//                   vn: 'Áp suất',
//                   jp: 'Áp suất'
//                 },
//                 saveDb: true,
//                 type: 'UINT16',
//                 newType: 'UINT16',
//                 unit: {
//                   index: 0,
//                   call: 'mpa',
//                   lable: 'Pressure (MPa)'
//                 },
//                 handle: 'x*1',
//                 integration: 'Keep'
//               },
//               {
//                 nodeId: 'ns=3;i=16844288',
//                 displayName: 'AMS00_PF3A_Temperature',
//                 attributeId: 13,
//                 default: 0,
//                 index: 1,
//                 name: {
//                   en: 'Temperature',
//                   vn: 'Nhiệt độ',
//                   jp: 'Nhiệt độ'
//                 },
//                 saveDb: true,
//                 type: 'SINT16',
//                 newType: 'SINT16',
//                 unit: {
//                   index: 1,
//                   call: 'c',
//                   lable: 'Temperature (°C)'
//                 },
//                 handle: 'x*1',
//                 integration: 'Keep'
//               }
//             ],
//             activeLog: false,
//             deviceId: '685e6ddb09dffc06dd5fce2f'
//           }
//         ]
//       },
//       {
//         _id: '68623c60a81355fcf3a8c4d3',
//         name: 'Exw2',
//         productId: '21321',
//         img: '',
//         protocol: 'opc-ua',
//         setting: {
//           OPCUAClient: {
//             requestedSessionTimeout: 1800000,
//             endpointMustExist: false,
//             connectionStrategy: {
//               maxRetry: 3,
//               initialDelay: 1000,
//               maxDelay: 10000,
//               randomisationFactor: 0.5
//             },
//             securityMode: 1,
//             securityPolicy: 'None'
//           },
//           connect: {
//             ip: '192.168.1.21',
//             port: '4840',
//             protocol: 'opc.tcp'
//           },
//           createSession: {
//             type: 1,
//             userName: 'admin',
//             password: 'admin'
//           },
//           createSubscription2: {
//             requestedPublishingInterval: 1000,
//             requestedLifetimeCount: 100,
//             requestedMaxKeepAliveCount: 10,
//             maxNotificationsPerPublish: 100,
//             publishingEnabled: false,
//             priority: 1
//           }
//         },
//         dataDevice: [
//           {
//             _id: '685e6ddb09dffc06dd5fce30',
//             subname: {
//               en: 'Machine',
//               vn: 'Máy',
//               jp: 'Máy'
//             },
//             name: {
//               en: 'CNC',
//               vn: 'CNC',
//               jp: 'CNC'
//             },
//             saveDb: false,
//             img: '',
//             index: 0,
//             mappingI: [
//               {
//                 nodeId: 'ns=3;i=16844544',
//                 displayName: 'AMS00_PF3A_Pressure',
//                 attributeId: 13,
//                 default: 0,
//                 index: 0,
//                 name: {
//                   en: 'Pressure',
//                   vn: 'Áp suất',
//                   jp: 'Áp suất'
//                 },
//                 saveDb: true,
//                 type: 'SINT16',
//                 newType: 'SINT16',
//                 unit: {
//                   index: 0,
//                   call: 'mpa',
//                   lable: 'Pressure (MPa)'
//                 },
//                 handle: 'x*1',
//                 integration: 'Keep'
//               },
//               {
//                 nodeId: 'ns=3;i=16844288',
//                 displayName: 'AMS00_PF3A_Temperature',
//                 attributeId: 13,
//                 default: 0,
//                 index: 1,
//                 name: {
//                   en: 'Temperature',
//                   vn: 'Nhiệt độ',
//                   jp: 'Nhiệt độ'
//                 },
//                 saveDb: true,
//                 type: 'UINT16',
//                 newType: 'UINT16',
//                 unit: {
//                   index: 0,
//                   call: 'mpa',
//                   lable: 'Pressure (MPa)'
//                 },
//                 handle: 'x*1',
//                 integration: 'Keep'
//               }
//             ],
//             activeLog: false,
//             deviceId: '685e6ddb09dffc06dd5fce2f'
//           },
//           {
//             _id: '685e6ddb09dffc06dd5fce31',
//             subname: {
//               en: 'Machine',
//               vn: 'Máy',
//               jp: 'Máy'
//             },
//             name: {
//               en: 'CNC 1',
//               vn: 'CNC 1',
//               jp: 'CNC 1'
//             },
//             saveDb: false,
//             img: '',
//             index: 1,
//             mappingI: [
//               {
//                 nodeId: 'ns=3;i=16844544',
//                 displayName: 'AMS00_PF3A_Pressure',
//                 attributeId: 13,
//                 default: 0,
//                 index: 0,
//                 name: {
//                   en: 'Pressure',
//                   vn: 'Áp suất',
//                   jp: 'Áp suất'
//                 },
//                 saveDb: true,
//                 type: 'UINT16',
//                 newType: 'UINT16',
//                 unit: {
//                   index: 0,
//                   call: 'mpa',
//                   lable: 'Pressure (MPa)'
//                 },
//                 handle: 'x*1',
//                 integration: 'Keep'
//               },
//               {
//                 nodeId: 'ns=3;i=16844288',
//                 displayName: 'AMS00_PF3A_Temperature',
//                 attributeId: 13,
//                 default: 0,
//                 index: 1,
//                 name: {
//                   en: 'Temperature',
//                   vn: 'Nhiệt độ',
//                   jp: 'Nhiệt độ'
//                 },
//                 saveDb: true,
//                 type: 'SINT16',
//                 newType: 'SINT16',
//                 unit: {
//                   index: 1,
//                   call: 'c',
//                   lable: 'Temperature (°C)'
//                 },
//                 handle: 'x*1',
//                 integration: 'Keep'
//               }
//             ],
//             activeLog: false,
//             deviceId: '685e6ddb09dffc06dd5fce2f'
//           }
//         ]
//       }
//     ]
//   }
// ]

// const datanek = [
//   {
//     _id: '685e11a98bfddbe254e2a383',
//     kind: 'header',
//     action: null,
//     index: 0,
//     level: 0,
//     title: {
//       vn: 'Chính',
//       en: 'Main',
//       jp: 'Main'
//     },
//     icon: 0
//   },
//   {
//     _id: '685e12e28bfddbe254e2a385',
//     kind: null,
//     action: null,
//     index: 1,
//     level: 0,
//     title: {
//       vn: 'Factory 1',
//       en: 'Factory 1',
//       jp: 'Nhà máy 1'
//     },
//     icon: 0,
//     children: [
//       {
//         _id: '686f721bf712480abb6cef10',
//         title: {
//           vn: 'Modle ELL',
//           en: 'Modle ELL',
//           jp: 'Modle ELL'
//         },
//         icon: 0,
//         index: 0,
//         level: 1,
//         children: [
//           {
//             '0': '686e437797f59c292b47008f',
//             _id: '6870c458745601ea613f0208',
//             title: {
//               vn: 'Line WIE31',
//               en: 'Line WIE31',
//               jp: 'Line WIE31'
//             },
//             icon: 0,
//             index: 0,
//             level: 3,
//             devices: ['6870cb2964794061fde6a3e1'],
//             segment: 'home/area/6870c458745601ea613f0208'
//           },
//           {
//             _id: '6870c4eb745601ea613f0209',
//             title: {
//               vn: 'Line WIE32',
//               en: 'Line WIE32',
//               jp: 'Line WIE32'
//             },
//             icon: 0,
//             index: 1,
//             level: 3,
//             devices: ['686e437797f59c292b47008f'],
//             segment: 'home/area/6870c4eb745601ea613f0209'
//           }
//         ]
//       }
//     ]
//   }
// ]

// const option = {
//   tooltip: {
//     trigger: 'axis',
//     axisPointer: { type: 'shadow' },
//     formatter: function (params) {
//       let result = params[0].axisValue + '<br/>' // ngày (Mon, Tue,...)
//       params.forEach((item) => {
//         let unit = ''
//         if (item.seriesName === 'Air commumtion' || item.seriesName === 'Air saving') {
//           unit = ' m³'
//         } else if (item.seriesName === 'Flow') {
//           unit = ' L/min'
//         } else if (item.seriesName === 'Time operation' || item.seriesName === 'Time Off') {
//           unit = ' h' // hoặc ' hours'
//         }
//         result += item.marker + ' ' + item.seriesName + ': ' + item.value + unit + '<br/>'
//       })
//       return result
//     }
//   },
//   title: {
//     text: 'Biểu đồ tiêu thụ khí nén', // tiêu đề chính
//     subtext: 'Air consumption - Flow - Time', // tiêu đề phụ (nếu cần)
//     left: 'center', // canh giữa (có thể: 'left' | 'center' | 'right')
//     top: 10 // khoảng cách từ trên xuống
//   },
//   legend: {
//     selected: {
//       Flow: false // tắt series này khi mở biểu đồ
//     }
//   },
//   toolbox: {
//     show: true,
//     feature: {
//       saveAsImage: { title: 'Save' },
//       dataView: { readOnly: false, title: 'View Data' },
//       myExportCSV: {
//         show: true,
//         title: 'Export CSV',
//         icon: 'path://M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-8 14H8v-2h3v2zm3-4H8v-2h6v2zm2-4H8V7h8v2z',
//         onclick: function () {
//           // Lấy option hiện tại
//           const opt = myChart.getOption()

//           // Header = tên series
//           let header = ['Category'].concat(opt.series.map((s) => s.name))
//           let rows = [header.join(',')]

//           // Duyệt theo trục X
//           opt.xAxis[0].data.forEach((cat, idx) => {
//             let row = [cat]
//             opt.series.forEach((s) => {
//               row.push(s.data[idx])
//             })
//             rows.push(row.join(','))
//           })

//           let csv = rows.join('\n')
//           let blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
//           let link = document.createElement('a')
//           link.href = URL.createObjectURL(blob)
//           link.download = 'chart-data.csv'
//           link.click()
//         }
//       },
//       myExportExcel: {
//         show: true,
//         title: 'Export Excel',
//         icon: 'path://M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm4.9 14-2.4-3.2L5 17h2.1l1.4-1.9L10 17h2l-2.8-3.7L12 9h-2l-1.3 1.8L7.4 9H5l2.5 3.3L5 16h2.4l1.3-1.7L10 16h-.1z',
//         onclick: function () {
//           const opt = myChart.getOption()

//           // Dữ liệu bảng
//           let header = ['Category'].concat(opt.series.map((s) => s.name))
//           let rows = [header]

//           opt.xAxis[0].data.forEach((cat, idx) => {
//             let row = [cat]
//             opt.series.forEach((s) => {
//               row.push(s.data[idx])
//             })
//             rows.push(row)
//           })

//           // Xuất Excel (dùng SheetJS nếu có, ở đây làm đơn giản thành CSV)
//           let csv = rows.map((r) => r.join(',')).join('\n')
//           let blob = new Blob([csv], { type: 'application/vnd.ms-excel' })
//           let link = document.createElement('a')
//           link.href = URL.createObjectURL(blob)
//           link.download = 'chart-data.xls'
//           link.click()
//         }
//       }
//     }
//   },
//   xAxis: [
//     {
//       type: 'category',
//       data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'a']
//     }
//   ],
//   yAxis: [
//     {
//       type: 'value',
//       name: 'm3',
//       position: 'left'
//     },
//     {
//       type: 'value',
//       name: 'l/min',
//       position: 'right'
//     },
//     {
//       type: 'value',
//       name: 'hours',
//       position: 'right',
//       offset: 60
//     }
//   ],
//   series: [
//     {
//       name: 'Air commumtion',
//       type: 'bar',
//       stack: 'm3',
//       yAxisIndex: 0,
//       emphasis: {
//         focus: 'series'
//       },
//       itemStyle: {
//         borderColor: 'black',
//         borderWidth: 0.5
//       },
//       data: [320, 332, 301, 334, 390, 330, 320, 2000]
//     },
//     {
//       name: 'Air saving',
//       type: 'bar',
//       stack: 'm3',
//       yAxisIndex: 0,
//       emphasis: {
//         focus: 'series'
//       },
//       itemStyle: {
//         borderRadius: [6, 6, 0, 0], // bo tròn 2 góc trên
//         borderColor: 'black',
//         borderWidth: 0.5
//       },
//       data: [320, 332, 301, 334, 390, 330, 320, 2000]
//     },
//     {
//       name: 'Time operation',
//       type: 'bar',
//       yAxisIndex: 2,
//       stack: 'Ad',
//       label: {
//         show: true,
//         formatter: (params) => ((params.value * 100) / 24).toFixed(0) + '%'
//       },
//       emphasis: {
//         focus: 'series'
//       },
//       data: [10, 12, 12, 12, 12, 12, 12, 12]
//     },
//     {
//       name: 'Time Off',
//       barWidth: 5,
//       type: 'bar',
//       yAxisIndex: 2,
//       stack: 'Ad',
//       emphasis: {
//         focus: 'series'
//       },
//       label: {
//         show: true,
//         formatter: (params) => ((params.value * 100) / 24).toFixed(0) + '%'
//       },
//       data: [14, 12, 12, 12, 12, 12, 12, 12]
//     },
//     {
//       name: 'Flow',
//       type: 'line',
//       showSymbol: false,
//       symbolSize: 1,
//       clip: true,
//       yAxisIndex: 1,
//       emphasis: {
//         focus: 'series'
//       },
//       itemStyle: {
//         color: 'red' // xanh
//       },
//       data: [14, 12, 12, null, 0, 12, 12, 12]
//     }
//   ]
// }
