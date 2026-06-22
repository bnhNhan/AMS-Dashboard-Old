const unitTypeDefs = `#graphql 
  scalar JSON
  type Mutation {
    addOneUnit(
      _id: ID!
      name: JSON!
      category: String!
      description: JSON
      base: String!
      units: JSON!
      rootId: ID
      adminId: ID
    ): unitResponse
    deleteOneUnit(
      _id: ID!
      category: String!
    ): unitResponse
    addChildUnit(
      _id: ID!
      units: JSON!
      category: String!
    ): unitResponse
    deleteOneChildUnit(
      _id: ID!
      units: JSON!
      category: String!
    ): unitResponse
  }
  type unitResponse {
    message: String!
    data: JSON
    code: Int
  }
`

export default unitTypeDefs
