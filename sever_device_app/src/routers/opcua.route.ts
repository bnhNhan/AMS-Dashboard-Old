import controlOpcua from '@/controllers/opcua/opcua.controller'
import { Router } from 'express'

const opcuaRouter = Router()

opcuaRouter.post('/opcua/get-nodeid', controlOpcua.getNodeidOPCUa)
opcuaRouter.post('/opcua/add-device', controlOpcua.createDevice)
opcuaRouter.post('/opcua/run-one-opcua', controlOpcua.runOneOpcUa)

export default opcuaRouter
