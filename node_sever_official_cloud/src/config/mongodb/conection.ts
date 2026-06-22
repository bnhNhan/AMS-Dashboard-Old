import { MongoClient, Db } from 'mongodb'
// import configData from '../../setting'
import configData from '../../util/setting'
//import dotenv from 'dotenv';

//dotenv.config();

//const MONGO_URI: string = process.env.MONGO_URI || 'mongodb://localhost:27017';
const MONGO_URI: string = `${configData.mongoDBUrl.protocol}://${configData.mongoDBUrl.username}:${configData.mongoDBUrl.password}@${configData.mongoDBUrl.host}:${configData.mongoDBUrl.port}/${configData.mongoDBUrl.database}?authSource=admin`
const DB_NAME: string = process.env.DB_NAME || 'SMC_Vietnam_Database'

class MongoDB {
  private static instance: MongoDB
  private client: MongoClient
  private db: Db | null = null

  private constructor() {
    this.client = new MongoClient(MONGO_URI, {
      maxPoolSize: 10,
      minPoolSize: 5,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 45000
    })
  }

  public static getInstance(): MongoDB {
    if (!MongoDB.instance) {
      MongoDB.instance = new MongoDB()
    }
    return MongoDB.instance
  }

  public async connect(): Promise<void> {
    if (this.db) {
      console.log('⚠️ Database already connected')
      return
    }

    try {
      await this.client.connect()
      this.db = this.client.db(DB_NAME)
      console.log('✅ MongoDB connected successfully!')
    } catch (error) {
      console.error('❌ MongoDB connection error:', error)
      throw new Error('Failed to connect to MongoDB')
    }
  }

  public getDB(): Db {
    if (!this.db) {
      throw new Error('Database connection is not established')
    }
    return this.db
  }

  public async close(): Promise<void> {
    if (this.client) {
      await this.client.close()
      this.db = null
      console.log('✅ MongoDB connection closed')
    }
  }
}

// Khởi tạo và export singleton instance
const connectDB = async (): Promise<void> => {
  await MongoDB.getInstance().connect()
}

const getDB = (): Db => {
  return MongoDB.getInstance().getDB()
}

const closeDB = async (): Promise<void> => {
  await MongoDB.getInstance().close()
}

export { connectDB, getDB, closeDB }
