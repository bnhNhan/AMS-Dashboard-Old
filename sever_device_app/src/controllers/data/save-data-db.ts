import clientApollo from '../../apollo/index.js'
import SAVE_DATA_DB from '../../apollo/device/save-data-db.js'

const saveDataDb = async (data: any, deviceId: string) => {
  const result = await clientApollo.request(SAVE_DATA_DB, { data, deviceId })
  return result
}

export default saveDataDb
