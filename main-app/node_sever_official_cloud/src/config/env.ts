import dotenv from 'dotenv'

dotenv.config()

export const config = {
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/myapp',
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key',
  port: parseInt(process.env.PORT || '4000', 10)
}
