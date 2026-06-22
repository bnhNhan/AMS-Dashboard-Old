import { ObjectId } from 'mongodb'

import LanguageType from '../utilities'

// const dataUnit = {
//   en: {
//     name: 'Mpa',
//     handle: '*1',
//     symbol: 'MPA'
//   }
// }

// 1. Đo độ dài (Length)
// Hệ mét (SI): mm, cm, m, km
// Hệ Anh-Mỹ: inch, foot, yard, mile
// Đơn vị cổ: dặm Trung Quốc, lý, thước, tấc (Việt Nam)
// Đơn vị thiên văn: AU (đơn vị thiên văn), năm ánh sáng, parsec

// 2. Đo khối lượng (Mass)
// Hệ mét: mg, g, kg, tấn
// Hệ Anh-Mỹ: ounce (oz), pound (lb), stone, ton (tấn Mỹ)
// Đơn vị cổ: lạng, chỉ, cân (Việt Nam, Trung Quốc)

// 3. Đo thể tích (Volume)
// Hệ mét: ml, lít (L), m³
// Hệ Anh-Mỹ: gallon, pint, quart, fluid ounce
// Đơn vị cổ: đấu, thùng, hộc (Việt Nam)

// 4. Đo thời gian (Time)
// Giây, phút, giờ, ngày, tuần, tháng, năm
// Thập kỷ, thế kỷ, thiên niên kỷ
// Đơn vị nhỏ hơn: mili giây, micro giây

// 5. Đo nhiệt độ (Temperature)
// Độ Celsius (°C)
// Độ Fahrenheit (°F)
// Kelvin (K) - dùng trong khoa học

// 6. Đo diện tích (Area)
// Hệ mét: cm², m², km², hecta (ha)
// Hệ Anh-Mỹ: square inch, square foot, acre

// 7. Đo tốc độ (Speed)
// km/h, m/s, mph (dặm/giờ), knot (hải lý/giờ)

// 8. Đo áp suất (Pressure)
// Pascal (Pa), bar, atm (khí quyển), mmHg (milimet thủy ngân)

// 9. Đo năng lượng (Energy)
// Joule (J), calorie (cal), kWh (kilowatt giờ), BTU

// 10. Đo lưu lượng (Flow rate)
// m³/s, lít/phút, gallon/phút

// 10. Đo lưu lượng (Flow rate)
// m³/s, lít/phút, gallon/phút

// 11. Đo tần số (Frequency)
// Hertz (Hz), kHz, MHz

// 12. Đo góc (Angle)
// Độ (°), radian (rad), gradian

// 13. Đo lực (Force)
// Newton (N), pound-force (lbf), dyne

// 14. Đo công suất (Power)
// Watt (W), mã lực (HP)

// 15. Đo điện (Electricity)
// Volt (V), Ampere (A), Ohm (Ω), Watt (W)

// 16. Đo dữ liệu (Data)
// Bit, byte, KB, MB, GB, TB

// 17. Đo độ phóng xạ (Radioactivity)
// Becquerel (Bq), Curie (Ci)

// const dataCheck = {
//   0: {
//     note: 'Đo độ dài (Length)', // ghi chú
//     mm: {
//       name: 'mm', // tên đơn vị km /
//       handle: '*1',
//       symbol: 'mm',
//       note: '' // ghi chú
//     },
//     cm: {
//       name: 'cm', // tên đơn vị km /
//       handle: '*1',
//       symbol: 'cm',
//       note: '' // ghi chú
//     },
//     m: {
//       name: 'cm', // tên đơn vị km /
//       handle: '*1',
//       symbol: 'cm',
//       note: '' // ghi chú
//     },
//     km: {
//       name: 'cm', // tên đơn vị km /
//       handle: '*1',
//       symbol: 'cm',
//       note: '' // ghi chú
//     }
//   },
//   1: {
//     mg: {
//       name: 'mm', // tên đơn vị km /
//       handle: '*1',
//       symbol: 'mm',
//       note: '' // ghi chú
//     }
//   }
// }

interface UnitType {
  index: number // Thứ tự để gọi
  call: string // ký hiệu để gọi
  //name: LanguageType // tên đơn vị km /
  //handle: string
  //symbol: string
  //note?: LanguageType // ghi chú
}

interface WarningType {
  code: number // giá trị cảnh báo const result = math.evaluate("10 <= a && a < 20", scope);
  name: LanguageType // Câu Alert
  acitive?: Array<string> // ['SMS', "Email", "Loa", "Notification"] // nên sung ojb để style cho gmail
  //range: number // giá trị lớn hơn
  delay?: number // tính bằng giây
  //ignore?: number // bỏ qua bao nhiếu giá trị
  number?: number // cách cảnh báo - 1 luôn luôn : 1 2 3 4 5
  affter?: number // cảnh báo lại sau mấy giây
  link?: string // link để trỏ tới
  index?: number // thứ tự hiển thi và độ ưu tiên

  style?: {
    // style warning https://mui.com/material-ui/react-alert/
    variant: string
    severity: string
    // cơn bản sau này thêm sau
    afterClose?: number
  }
  //type: // dạng cảnh báo top bottom để lọc theo cảnh báo
  //duplecheck: // thêm điều kiện ở alert
}

interface TypeofType {
  lable: string // Int32
  value: string // Int32
}

interface ExpansionType {
  //total?: number
  code?: string // hàm điều kiện sử lý
  name: LanguageType // name
  index: number // thứ tự hiển thị
  type: string // kiểu dữ liệu
  unit: UnitType
  handle: string // xử lý data x + 1
  //condition: string // giá trị của biến phải lớn hon hay bé hơn
  style?: {
    // kiểu style
    color: string
  }
}

interface MappingIType {
  index: number // thứ tự hiển thị
  nodeId: string
  name: LanguageType // Tên chính
  subName?: LanguageType // Tên Phụ
  energy?: LanguageType // Dạng năng lượng
  saveDB?: boolean // có lưu data base hay không
  //indexMachine: number // số thứ tự của máy trên view của KH
  default?: any // giá trị mặc định
  attributeId: number // Int || Uint | string
  icon?: number // loại icon
  img?: string | ObjectId // ảnh thực tế
  swap?: number // 16 byte or 32 byte
  type: TypeofType // kiểu dữ liệu
  newType?: string // kiểu dữ liệu mới
  unit: UnitType // MPA, Oc, %
  handle: string // xử lý data trước
  expan: Array<{
    // expansion: mở rộng data
    //style?: {} // kiểu hiện thị sẽ là
    type: string // gọp lại hay hiển thị theo kiểu bình thường
    value: Array<ExpansionType>
  }>
  // scope?: {
  //   min: number
  //   max: number
  //   default: null
  // }
  war?: Array<WarningType> // Warning cảnh báo
  integ?: string // keep or sum or total kiểu tính tổng data
  //fcn: string // O: Out or I: In or IO
  note?: LanguageType
  //styte?: {} // tên note
}
interface MappingOType {
  index: number // thứ tự hiển thị
  nodeId: string
  energy?: LanguageType // loại năng lượng // loại năng lượng
  name: LanguageType
  saveDb: boolean
  icon?: number // loại icon
  img?: string | ObjectId // ảnh thực tế
  //indexMachine?: number // số thứ tự của máy trên view của KH
  attributeId: string // Int || Uint | string
  //swap: number // 16 byte or 32 byte
  type: TypeofType // kiểu dữ liệu Unit string sunint bloolen
  //value: any // tuỳ theo type sẽ có value phù hợp
  newType?: string // kiểu dữ liệu mới Unit string sunint
  handle?: string
  unit?: UnitType // MPA, Oc, %
  // scope?: {
  //   min: number
  //   max: number
  //   default: any
  // }
  expansion: {
    //style?: {} // kiểu hiện thị sẽ là
    type: string // gọp lại hay hiển thị theo kiểu bình thường
    value: Array<ExpansionType>
  }
  warning?: Array<WarningType>
  //integration?: string // sum or normal or acc
  //fcn: string // O: Out or I: In or IO
  note?: LanguageType // tên note
  safe?: [] // check oan toàn trước khi active
  //style?: {}
}

interface DataViewType {
  subName: LanguageType // Line : Line 01
  name: LanguageType // tên máy
  saveDb: boolean //  có lưu data hay không
  //handule?: xử lý trước khi save
  inforDevice?: ObjectId // thông tin đầy đủ của toàn bộ thông số thiết bị
  inforMachine?: ObjectId // thông tin đầy đủ của toàn bộ data máy
  img?: Buffer // ảnh chính
  describe?: LanguageType // Mô tả thông tin máy
  typeSeries?: ObjectId // Phân theo từng loai kiểu máy: bao gồm hình ảnh, mã con, điều kiện bảo trì, làm gì version, năng lương tiệu thu mẫu
  userInchart?: ObjectId[] // bảo trì, công nhân và người vận hành
  // infor: {} ngày tạo máy số giờ hoạt động
  index: number // thứ tự hiển thị
  mappingI?: MappingIType
  mappingO?: MappingOType
  activeLog?: boolean
  loger?: ObjectId // để loger dữ liệu
  //schedule: ObjectId // lên lịch active thiết bị
  view?: ObjectId
  createdAt: Date
  updatedAt: Date
  createdBy?: ObjectId
  updatedBy?: ObjectId
}

export default DataViewType
