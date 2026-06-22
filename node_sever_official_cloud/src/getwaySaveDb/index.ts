import { subscribeToTopicMqtt } from '../protocol/mqtt/connection'

const saveDataToDb = async (data: any) => {
  console.log(data)
}

subscribeToTopicMqtt('test')


const data = ( topic: string, message: string ) => {
  console.log(topic, message)
}

data('test', 'test')