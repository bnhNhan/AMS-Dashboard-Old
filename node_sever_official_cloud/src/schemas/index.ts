import { mergeTypeDefs } from '@graphql-tools/merge'

import userTypeDefs from './user/user.typeDefs'
import areaTypeDefs from './area/area.typeDefs'
import deviceTypeDefs from './device/device.typeDefs'
import kindTypeDefs from './kind/kind.typeDefs'
import companyTypeDefs from './company/company.tyDefs'
import productionTypeDefs from './production/production.typeDefs'
import dataTypeDefs from './data/data.typeDefs'
import facilityTypeDefs from './facility/facility.typeDefs'
import unitTypeDefs from './facility/unit.typeDefs'
import viewTypeDefs from './view/view.typeDefs'

const typeDefs = mergeTypeDefs([
  userTypeDefs,
  kindTypeDefs,
  areaTypeDefs,
  deviceTypeDefs,
  companyTypeDefs,
  productionTypeDefs,
  dataTypeDefs,
  facilityTypeDefs,
  unitTypeDefs,
  viewTypeDefs
])

export default typeDefs
