const userTypeDefs = `#graphql
    type Query {
      getAllUser(_id: String!): UserListResponse
    }
    input UsageInput {
      total: Int
      use: Int
    }
    input SourceInput {
      user: UsageInput
      device: UsageInput
      tagData: UsageInput
      tagView: UsageInput
    }
    type Mutation {
      loginUser(username: String!, password: String!, side: String!): UserResponse
      registerUser(
        username: String!
        password: String!
        type: String
        side: String
        children: String
        rootId: ID
        adminId: ID
        level: Int
        source: SourceInput
        facility: JSON
        createFact: Boolean
      ): UserResponse
      changePassword(email: String!, oldPassword: String!, newPassword: String!): UserResponse
    }
    type userRule {
      _id: ID
      name: String
      description: String
      type: String
      read: Boolean
      write: Boolean
      delete: Boolean
      add: Boolean
      edit: Boolean
      createdAt: String
      updatedAt: String
    }
    type Usage {
      total: Int
      use: Int
    }
    type Source {
      user: Usage
      device: Usage
      tagData: Usage
      tagView: Usage
    } 
    type User {
      _id: ID
      username: String
      type: String
      side: String
      rule: userRule
      children: [User!]
      rootId: ID
      adminId: ID
      source: Source
      level: Int
      createdAt: String
      updatedAt: String
      facility: JSON
    }

    type UserResponse {
      message: String
      code: Int
      data: User
      token: String
    }
    type UserListResponse {
      message: String!
      data: [User]
      code: Int!
    }
`
export default userTypeDefs
