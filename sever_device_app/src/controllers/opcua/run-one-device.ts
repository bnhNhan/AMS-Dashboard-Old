import { updateFileOpcUa } from '@/utils/operation-file'
import mainOPCUa from '@/protocol/opcua/main-opcua'

const runOneOpcUa = async (data: any) => {
  try {
    const result = await mainOPCUa(data)

    if (result?.code === 200) {
      updateFileOpcUa(data._id, 'add')
    }
    return {
      message: result?.message,
      data: result?.data,
      code: result?.code
    }
  } catch (error) {
    return {
      message: 'error',
      data: null,
      code: 500
    }
  }
}

export default runOneOpcUa
