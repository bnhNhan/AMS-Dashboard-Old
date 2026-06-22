import { mergeResolvers } from '@graphql-tools/merge'

import resolversUser from './user'
import resolversArea from './area'
import resolversDevice from './device'
import resolversKind from './kind'
import reresolversCompany from './company'
import reresolversProduction from './production'
import reresolversData from './data'
import resolversFacility from './facility'
import resolversUnit from './facility/unit'
import resolversView from './view'

const resolvers = mergeResolvers([
  resolversKind,
  resolversArea,
  resolversDevice,
  reresolversCompany,
  reresolversProduction,
  reresolversData,
  resolversFacility,
  resolversUser,
  resolversUnit,
  resolversView
])

export default resolvers
