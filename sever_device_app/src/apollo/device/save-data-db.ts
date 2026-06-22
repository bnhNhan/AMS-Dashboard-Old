import { gql } from 'graphql-request'

const SAVE_DATA_DB = gql`
  mutation AddData($data: JSON!, $deviceId: ID!) {
    addData(data: $data, deviceId: $deviceId) {
      code
      message
    }
  }
`

export default SAVE_DATA_DB
