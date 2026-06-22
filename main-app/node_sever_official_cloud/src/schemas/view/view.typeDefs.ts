const viewTypeDefs = `#graphql
    scalar JSON
    type Query {
      getViewById(_id: ID!): viewModel
    }
    type viewModel {
      message: String!
      data: JSON
      code: Int!
    }
`
export default viewTypeDefs
