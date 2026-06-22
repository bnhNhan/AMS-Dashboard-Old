import loadNodeIdOPCUa, { TypePamram } from '@/protocol/opcua/loadNodeID'
import { Request, Response } from 'express'
import useDevice from '@/hooks/useDevice'
import runOneOpcUa from './run-one-device'
import { updateFileOpcUa } from '@/utils/operation-file'

const controlOpcua = {
  getNodeidOPCUa: async (req: Request, res: Response) => {
    try {
      const data = req.body
      //console.log('data 1111111111111111111111111111', data)
      //console.log('📥 Received data from Next.js:', data)
      // Process the received data here
      const resultNodeid = await loadNodeIdOPCUa(data.setting as unknown as TypePamram, {
        ...data.filter,
        visited: new Set()
      })
      // You can add your business logic here
      res.status(200).json({
        message: resultNodeid?.message,
        data: resultNodeid?.data,
        code: resultNodeid?.code
      })
      return
    } catch (error) {
      console.error('❌ Error processing data:', error)
      res.status(500).json({
        message: 'Error processing data',
        data: null,
        code: 500
      })
      return
    }
  },
  createDevice: async (req: Request, res: Response) => {
    try {
      const data = req.body
      console.log('data', data)
      //console.log('result ->>>>>>>>>>>>>>>>>>>>>>>>>>>>', data)
      //console.log('📥 Received data from Next.js:', data)
      const result = await useDevice.createDeviceApollo(data)
      // //console.log('result ->>>>>>>>>>>>>>>>>>>>>>>>>>>>', result)
      res.status(200).json({
        message: result.message,
        data: result.data,
        code: result.code
      })
      return
    } catch (error) {
      console.error('❌ Error processing data:', error)
      res.status(500).json({
        message: 'Error processing data',
        data: null,
        code: 500
      })
      return
    }
  },
  runOneOpcUa: async (req: Request, res: Response) => {
    try {
      const data = req.body
      //console.log('📥 Received data from Next.js:', data)
      const dataOpcUa = await updateFileOpcUa([], 'getFile')
      //console.log('dataOpcua', dataOpcUa)
      const check = dataOpcUa.includes(data._id)
      //console.log('check', check)
      if (check) {
        res.status(404).json({
          message: 'The device has been connected before',
          data: false,
          code: 404
        })
        return
      }

      const getDataDevice = await useDevice.getOneDevice(data._id)
      //console.log('getDataDevice ->>>>>>>>>>>>>>>>>>>>>>>>>>>>', getDataDevice)

      const result = await runOneOpcUa(getDataDevice.data)
      res.status(200).json({
        message: result.message,
        data: result.data,
        code: result.code
      })
      return
    } catch (error) {
      //console.error('❌ Error processing data:', error)
      res.status(500).json({
        message: 'Error processing data',
        data: false,
        code: 500
      })
      return
    }
  }
}

export default controlOpcua
