const areaTypeDefs = `#graphql
  scalar JSON
  type Query {
    getAllAreaByIdAndRootId(adminId: ID!, rootId: ID!): listArea
    getAllArea(_id: ID!, level: Int!): listArea
    getSideBar(adminId: ID!): siderBar
    getOneAreaById(_id: ID!): areaResponse
  }
  input ChipTypeInput {
    type: Int
    label: String
    color: String
    size: String
    variant: String
  }
  input titleInput {
    vn: String
    en: String
    jp: String
  } 
  type Mutation {
    createArea(
      _id: ID
      kind: String
      kindId: ID
      title: JSON!
      subName: JSON
      describe: JSON
      segment: String
      icon: Int
      action: ChipTypeInput
      children: ID      # Sửa: khai báo là danh sách ID
      pattern: String
      index: Int!
      level: Int!
      rootId: ID!
      adminId: ID!
    ): areaResponse
    deleteOneAreaById(_id: ID!): areaResponse
  }
  type ChipType {
    type: Int
    label: String
    color: String
    size: String
    variant: String
  } 
  type areaModel {
    _id: ID!
    title: JSON!
    segment: String!
    icon: Int!
    action: ChipType
    children: [areaModel!]   # Cho phép đệ quy
    pattern: String
    subName: JSON
    describe: JSON
    index: Int
    level: String
    rootId: ID!
    adminId: ID!
    createdAt: String
    updatedAt: String
  }

  type areaResponse {
    message: String!
    data: JSON
    code: Int
  }

  type listArea {
    message: String
    data: JSON
    code: Int
  }
  type kind {
    _id: ID
    index: Int
    kind: String
    level: Int
    action: ChipType
    title: JSON
    segment: String
    icon: Int
    children: [kind]
  }
  type siderBar {
    message: String!
    data: [JSON]
    code: Int
  }
`
export default areaTypeDefs
