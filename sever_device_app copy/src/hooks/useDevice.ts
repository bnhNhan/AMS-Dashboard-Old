import clientApollo from '@/apollo'

import { CREATE_DEVICE_MUTATION } from '@/graphql/mutations/device'
import { GET_ONE_DEVICE_BY_ID, GET_ALL_DEVICE } from '@/graphql/queries/device'

const useDevice = {
  createDeviceApollo: async (data: any) => {
    try {
      //console.log('result ->>>>>>>>>>>>>>>>>>>>>>>>>>>>', data)
      const result = await clientApollo.request<any>(CREATE_DEVICE_MUTATION, data)
      return {
        message: result.createDevice.message,
        data: result.createDevice,
        code: result.createDevice.code
      }
    } catch (error) {
      return {
        message: 'Create device failed',
        data: null,
        code: 500
      }
    }
  },
  getAllDevice: async (userId: string) => {
    try {
      const data = await clientApollo.request<any>(GET_ALL_DEVICE, {
        userId: userId
      })
      return {
        message: 'success',
        data: data.getAllDeviceByUserId.data,
        code: data.getAllDeviceByUserId.code
      }
    } catch (error) {
      console.log('error', error)
      return {
        message: 'error',
        data: null,
        code: 500
      }
    }
  },
  getOneDevice: async (id: string) => {
    try {
      const data = await clientApollo.request<any>(GET_ONE_DEVICE_BY_ID, {
        id: id
      })
      //console.log('data', data)
      return {
        message: 'success',
        data: data.getOneDevice.data,
        code: data.getOneDevice.code
      }
    } catch (error) {
      return {
        message: 'error',
        data: null,
        code: 500
      }
    }
  }
}

export default useDevice
