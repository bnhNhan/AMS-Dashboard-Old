const companyTypeDefs = `#graphql
  type Mutation {
    createCompany(
      name: String!
      nation: String!
      zip: String!
    ): companyResponse
  }
  type companyModel {
    name: String!
    nation: String!
    zip: String!
    createdAt: String
    updatedAt: String
  }

  type companyResponse {
    message: String!
    data: companyModel
    code: Int
  }

  type listCompany {
    message: String!
    data: [companyModel]
    code: Int
  }
`
export default companyTypeDefs
