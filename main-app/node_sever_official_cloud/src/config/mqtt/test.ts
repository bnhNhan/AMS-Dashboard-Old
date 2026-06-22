import { publishMessageMqtt, subscribeToTopicMqtt } from './conection'

const data: Array<number> = Array.from({ length: 10 }, (_, index) => index + 1)
console.log(data)
setInterval(() => {
  data.map((data) => {
    publishMessageMqtt(data.toString(), data.toString())
  })
}, 1000)

data.map((data) => {
  subscribeToTopicMqtt(data.toString())
})
