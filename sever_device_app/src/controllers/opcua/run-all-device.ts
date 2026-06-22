import mainOPCUa from '../../protocol/opcua/main-opcua'
import useDevice from '@/hooks/useDevice'
import { updateFileOpcUa } from '@/utils/operation-file'

export const runAllDevice = async (userId: string) => {
  try {
    if (!userId) {
      return {
        message: 'error',
        data: false,
        code: 500
      }
    }
    const data = await useDevice.getAllDevice(userId)

    if (data.data) {
      const devices = data.data

      for (const device of devices) {
        const dataOpcUa = await updateFileOpcUa([], 'getFile')
        const check = dataOpcUa.includes(device._id)
        if (check) {
          continue
        } else {
          const connect = await mainOPCUa(device)

          if (connect?.code === 200) {
            await updateFileOpcUa(device._id, 'add')
          }
        }
      }
    }
    console.log('runAllDevice success', data)
    return {
      message: 'success',
      data: true,
      code: 200
    }
  } catch (error) {
    console.log('error', error)
    return {
      message: 'error',
      data: false,
      code: 500
    }
  }
}
