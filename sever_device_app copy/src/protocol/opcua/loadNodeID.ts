import {
  ClientSession,
  OPCUAClientOptions,
  UserIdentityInfo,
  CreateSubscriptionRequestOptions,
  ReadValueIdOptions,
  MonitoringParametersOptions,
  TimestampsToReturn
} from 'node-opcua'

import connectOPCUaServer from './connection-opcua'

import { Typeconnect } from './connection-opcua'

interface TypeOptinLoad {
  //session: ClientSession // Bạn có thể thay `any` bằng `ClientSession` nếu dùng đầy đủ kiểu của node-opcua
  filter: number // lọc theo
  nodeId: string // ObjectsFolder RootFolder
  visited: Set<string> // = new Set()
}

interface TypeOptinLoadId extends TypeOptinLoad {
  session: ClientSession // Bạn có thể thay `any` bằng `ClientSession` nếu dùng đầy đủ kiểu của node-opcua
}

async function browseRecursive(option: TypeOptinLoadId): Promise<string[]> {
  if (option.visited.has(option.nodeId)) return []
  option.visited.add(option.nodeId)
  const nodes: any = []
  const browseResult = await option.session.browse({
    nodeId: option?.nodeId,
    referenceTypeId: 'HierarchicalReferences', // "HasComponent or "HasProperty" or "HasTypeDefinition" or "HasSubtype"
    browseDirection: 0, // BrowseDirection.Forward
    includeSubtypes: true,
    resultMask: 63
  })
  for (const ref of browseResult.references || []) {
    const currentNodeId = ref.nodeId.toString()
    const matchs = ref.displayName.toString().match(/text=([^ ]+)/) || 'Unknown'
    if (ref?.browseName.namespaceIndex == option.filter) {
      nodes.push({
        nodeId: currentNodeId,
        tagName: matchs[1]
        //namespaceIndex: ref?.browseName.namespaceIndex,
        //TypeDefinition: ref.typeDefinition.value
      })
    }
    const childNodes = await browseRecursive({ ...option, nodeId: currentNodeId })
    nodes.push(...childNodes)
  }
  return nodes
}

export interface TypePamram {
  OPCUAClient: OPCUAClientOptions
  connect: Typeconnect
  createSession: UserIdentityInfo
  createSubscription2?: CreateSubscriptionRequestOptions
  monitorItems?: {
    itemsToMonitor: ReadValueIdOptions[]
    requestedParameters: MonitoringParametersOptions
    timestampsToReturn: TimestampsToReturn
  }
}

async function loadNodeIdOPCUa(param: TypePamram, option: TypeOptinLoad) {
  try {
    const clientOPCUA = await connectOPCUaServer(param.OPCUAClient, param.connect)
    if (clientOPCUA) {
      const session = await clientOPCUA.createSession(param.createSession)
      //console.log('session', session)
      const allNodeIds = await browseRecursive({ ...option, session: session })
      //console.log('Một vài nodeId:', allNodeIds)
      await session.close()
      await clientOPCUA.disconnect()
      return {
        message: 'Get node id success',
        data: allNodeIds,
        code: 200
      }
    }
  } catch {
    return {
      message: 'Load nodeId failed',
      data: [],
      code: 500
    }
  }
}

export default loadNodeIdOPCUa
