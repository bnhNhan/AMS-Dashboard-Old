import { dataModel } from '@/models/data'
import { ObjectId } from 'mongodb'

/**
 * Xóa data cũ hơn 15 ngày trong collection "data"
 * Giữ lại record cuối cùng (có timestamp lớn nhất) của mỗi ngày
 */
export const cleanupOldDataKeepLastOfDay = async () => {
  try {
    const collection = await dataModel()
    const fifteenDaysAgo = new Date(Date.now() - 1000 * 60 * 60 * 24 * 1)

    // Tìm tất cả record cũ hơn 15 ngày
    const oldRecords = await collection
      .find({
        timestamp: { $lt: fifteenDaysAgo }
      })
      .toArray()

    if (oldRecords.length === 0) {
      console.log('✅ No old data to clean up')
      return { deletedCount: 0, keptCount: 0 }
    }

    // Nhóm theo ngày và tìm record cuối cùng của mỗi ngày (timestamp lớn nhất)
    const lastRecordsOfDay = new Map<string, { _id: ObjectId; timestamp: Date }>()

    oldRecords.forEach((record) => {
      if (!record.timestamp) return

      const date = new Date(record.timestamp)
      // Tạo key từ ngày (YYYY-MM-DD)
      const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

      const recordTimestamp = new Date(record.timestamp)

      // Nếu chưa có record cho ngày này, hoặc record này có timestamp lớn hơn
      if (!lastRecordsOfDay.has(dateKey)) {
        lastRecordsOfDay.set(dateKey, { _id: record._id, timestamp: recordTimestamp })
      } else {
        const existing = lastRecordsOfDay.get(dateKey)!
        if (recordTimestamp > existing.timestamp) {
          lastRecordsOfDay.set(dateKey, { _id: record._id, timestamp: recordTimestamp })
        }
      }
    })

    // Lấy danh sách _id của các record cần giữ lại
    const idsToKeep = Array.from(lastRecordsOfDay.values()).map((item) => item._id)

    // Xóa tất cả record cũ hơn 15 ngày, trừ các record cuối cùng của mỗi ngày
    const deleteResult = await collection.deleteMany({
      timestamp: { $lt: fifteenDaysAgo },
      _id: { $nin: idsToKeep }
    })

    console.log(`✅ Cleanup completed:`)
    console.log(`   - Deleted: ${deleteResult.deletedCount} documents`)
    console.log(`   - Kept (last of each day): ${idsToKeep.length} documents`)

    return {
      deletedCount: deleteResult.deletedCount,
      keptCount: idsToKeep.length
    }
  } catch (error) {
    console.error('❌ Error cleaning up old data:', error)
    throw error
  }
}
