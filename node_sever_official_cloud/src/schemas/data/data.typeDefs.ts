const dataTypeDefs = `#graphql
    type Mutation {
        addData(data: JSON!, deviceId: ID!): resposeData
    }
    type Data {
        _id: ID
        data: JSON
        deviceId: ID
        createdAt: String
        updatedAt: String
    }
    type resposeData {
        code: Int!
        message: String!
        data: [Data]
    }
`
export default dataTypeDefs
