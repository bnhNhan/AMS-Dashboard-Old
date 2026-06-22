const productionTypeDefs = `#graphql
  type Mutation {
    createProduction(
      name: String!
      code: String!
      image: String
      companyId: ID!
    ): productionResponse
  }
  type productionModel {
    _id: ID
    name: String
    code: String
    image: String
    children: [productionModel]
    companyId: ID
    createdAt: String
    updatedAt: String
  }
  type productionResponse {
    message: String!
    data: productionModel
    code: Int
  }
  type listProduction {
    message: String!
    data: [productionModel]
    code: Int
  }
`
export default productionTypeDefs
