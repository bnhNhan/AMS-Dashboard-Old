import { GraphQLClient } from 'graphql-request'
import configData from '../utils/setting.js'

// URL của GraphQL endpoint (thường là từ Apollo Server)
const endpoint = `${configData.server.protocol}://${configData.server.host}:${configData.server.port}/graphql`
console.log('endpoint', endpoint)

// Tạo client
const clientApollo = new GraphQLClient(endpoint, {
  headers: {
    'Content-Type': 'application/json'
  },
  mode: 'cors',
  credentials: 'include'
})

export default clientApollo
