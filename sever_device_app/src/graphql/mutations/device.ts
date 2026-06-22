import { gql } from 'graphql-request'

const CREATE_DEVICE_MUTATION = gql`
  mutation CreateDevice(
    $productId: String!
    $protocol: String!
    $areaId: ID!
    $userId: ID!
    $setting: JSON
    $name: String
    $mapping: JSON
    $cycle: JSON
    $bridge: JSON
    $img: String
    $company: ID
  ) {
    createDevice(
      productId: $productId
      protocol: $protocol
      areaId: $areaId
      userId: $userId
      setting: $setting
      name: $name
      mapping: $mapping
      cycle: $cycle
      bridge: $bridge
      img: $img
      company: $company
    ) {
      message
      code
      data
    }
  }
`

export { CREATE_DEVICE_MUTATION }
