const deviceTypeDefs = `#graphql
    scalar JSON
    type Query {
      getAllDevice(areaId: ID!, userId: ID, adminId: ID, rootId: ID): allDeviceInArea
      getOneDevice(_id: ID!): allDeviceInArea
      getAllDeviceByUserId(userId: ID!): allDeviceInArea
      getOneDeviceByProductId(
        _id: String!
        startDate: String!
        endDate: String!
        rangeTime: String!
        lang: String
        unit: JSON
      ): allDeviceInArea
    }
    type Mutation {
      createDevice(
      name: String, 
      productId: String!, 
      img: String, 
      company: ID, 
      protocol: String!,
      setting: JSON, 
      mapping: JSON, 
      areaId: ID!,
      userId: ID!
      cycle: JSON
      bridge: JSON
      ): 
      deviceResponse
      expandDevice(_id: ID!, mapping: JSON): allDeviceInArea
      deleteOneDevice(_id: ID!): allDeviceInArea
      editOneDevice(data: JSON): allDeviceInArea
    }

    type device {
      _id: ID
      name: String
      codeId: String
      productId: String
      img: String
      company: ID
      catalogDevice: ID
      protocol: String
      setting: JSON
      mapping: JSON
      cycle: JSON
      bridge: JSON
      areaId: ID
      rootId: ID
      adminId: ID
      userId: ID
      createdBy: ID
      updatedBy: ID
      createdAt: String
      updatedAt: String
    }
    type deviceResponse {
      message: String!
      data: JSON
      code: Int
    } 
    type allDeviceInArea {
      message: String!
      data: JSON
      code: Int
    }
`
export default deviceTypeDefs
