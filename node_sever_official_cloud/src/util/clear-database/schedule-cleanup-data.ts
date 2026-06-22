import schedule from 'node-schedule'
import { cleanupOldDataKeepLastOfDay } from './cleanup-old-data-base-mongo'

export const scheduleCleanupData = async () => {
  const job = schedule.scheduleJob(
    {
      hour: 0,
      minute: 5,
      tz: 'Asia/Ho_Chi_Minh'
    },
    async () => {
      console.log('🕛 Cleanup job started:', new Date())
      try {
        await cleanupOldDataKeepLastOfDay()
        console.log('✅ Cleanup done')
      } catch (err) {
        console.error('❌ Cleanup error:', err)
      }
    }
  )
  return job
}

export default scheduleCleanupData
// const job = schedule.scheduleJob(
//   {
//     hour: 0,
//     minute: 5,
//     tz: 'Asia/Ho_Chi_Minh'
//   },
//   async () => {
//     console.log('🕛 Cleanup job started:', new Date())
//     try {
//       await cleanupOldDataKeepLastOfDay()
//       console.log('✅ Cleanup done')
//     } catch (err) {
//       console.error('❌ Cleanup error:', err)
//     }
//   }
// )
