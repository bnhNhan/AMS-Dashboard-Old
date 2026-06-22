const kindTypeDefs = `#graphql
  type Query {
    getAllKind(rootUserId: ID!): listKind
  }
  input titleInput {
    vn: String
    en: String
  }
  type Mutation {
    createKind(
      index: Int!
      kind: String!
      title: titleInput!
      children: [ID!]      # Sửa: khai báo là danh sách ID
      rootId: ID!
      adminId: ID!
    ): kindResponse
  }

  type companyModel{
    _id: ID!
  }

  type titleType {
    en: String
    vn: String
  }
  type kindModel {
    _id: ID!
    index: Int
    kind: String
    title: titleType!
    children: [companyModel!]   # Cho phép đệ quy
    rootId: ID!
    adminId: ID!
    createdAt: String
    updatedAt: String
  }

  type kindResponse {
    message: String!
    data: kindModel
    code: Int
  }

  type listKind {
    message: String!
    data: [kindModel]
    code: Int
  }
`
export default kindTypeDefs
