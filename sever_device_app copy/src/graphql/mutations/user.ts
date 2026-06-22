import { gql } from 'graphql-request'

export const USER_LOGIN_MUTATION = gql`
  mutation loginUser($username: String!, $password: String!, $side: String!) {
    loginUser(username: $username, password: $password, side: $side) {
      message
      code
      data {
        _id
        username
        type
        side
        adminId
        rootId
        source {
          user {
            total
            use
          }
          device {
            total
            use
          }
          tagData {
            total
            use
          }
          tagView {
            total
            use
          }
        }
        level
      }
      token
    }
  }
`
