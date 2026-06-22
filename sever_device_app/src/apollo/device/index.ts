import { gql } from 'graphql-request'

export const CREATE_DEVICE_MUTATION = gql`
  mutation CreateDevice(
    $productId: String!
    $protocol: String!
    $areaId: ID!
    $userId: ID!
    $name: String
    $img: String
    $company: ID
    $setting: JSON
    $mapping: JSON
    $bridge: JSON
    $time: JSON
  ) {
    createDevice(
      productId: $productId
      protocol: $protocol
      areaId: $areaId
      userId: $userId
      name: $name
      img: $img
      company: $company
      setting: $setting
      mapping: $mapping
      bridge: $bridge
      time: $time
    ) {
      message
      code
    }
  }
`

export const GET_ALL_DEVICE_QUERY = gql`
  query GetAllDevice($areaId: ID!) {
    getAllDevice(areaId: $areaId) {
      message
      data
    }
  }
`
