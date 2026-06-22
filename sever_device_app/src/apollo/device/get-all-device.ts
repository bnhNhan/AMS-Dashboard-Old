import { gql } from 'graphql-request'

const GET_ALL_DEVICE = gql`
  query ExampleQuery($userId: ID!) {
    getAllDeviceByUserId(userId: $userId) {
      data
      message
      code
    }
  }
`
export default GET_ALL_DEVICE
