import { gql } from 'graphql-request'

const GET_ONE_DEVICE_BY_ID = gql`
  query GetOneDevice($id: ID!) {
    getOneDevice(_id: $id) {
      data
      message
      code
    }
  }
`

const GET_ALL_DEVICE = gql`
  query GetAllDevice($userId: ID!) {
    getAllDeviceByUserId(userId: $userId) {
      data
      message
      code
    }
  }
`
export { GET_ONE_DEVICE_BY_ID, GET_ALL_DEVICE }
