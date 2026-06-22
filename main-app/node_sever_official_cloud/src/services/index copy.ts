// File chính khởi tạo Express, Apollo Server, và tích hợp các middleware, plugin.
// Ví dụ: Kết nối MongoDB, áp dụng middleware JWT, và chạy server HTTPS.

import { ApolloServer } from '@apollo/server'
import { expressMiddleware } from '@apollo/server/express4'
import express from 'express'
import https from 'https'
import fs from 'fs'
import cors from 'cors'
import path from 'path'
import { GraphQLError } from 'graphql'
import { GraphQLJSON } from 'graphql-type-json'

import optimizeQueryPlugin from '../util/optimizeQueryPlugin'

import typeDefs from '../schemas'

import resolvers from '../controllers'

import { connectDB } from '../config/mongodb/conection'
import { verifyToken } from '../middlewares/jwt'

import { userRuleType } from '../models/user'

import configData from '../util/setting'

interface UserPayload {
  rule: userRuleType // Thêm trường role
  userId: string
}

// Interface cho Apollo context
interface ApolloContext {
  req: express.Request
  res: express.Response
  user?: UserPayload
}

// 4. Tạo Apollo Server
async function startServer() {
  const app = express()
  //const isDev = process.env.NODE_ENV !== 'production'
  // Create ApolloServer
  const server = new ApolloServer<ApolloContext>({
    typeDefs,
    //resolvers,
    resolvers: {
      JSON: GraphQLJSON, // Đăng ký scalar JSON
      ...resolvers // Các resolvers khác
    },
    //introspection: true, // Bật introspection
    plugins: [optimizeQueryPlugin]
  })

  await server.start()

  // Cấu hình Apollo middleware với JWT authentication
  app.use(
    '/graphql',
    cors({
      origin: '*',
      //allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: true
    }),
    express.json(),
    expressMiddleware(server, {
      context: async ({ req, res }) => {
        //Middleware chặn introspection
        return { req, res }

        const operationName = req.body?.operationName

        if (operationName === 'IntrospectionQuery' && process.env.NODE_ENV === 'production') {
          throw new GraphQLError('Introspection is disabled in production.', {
            extensions: { code: 'FORBIDDEN' }
          })
        }
        //⚠️ Bỏ qua xác thực JWT nếu đang gọi login
        if (operationName === 'loginUser' || operationName === 'registerUser') {
          // import rateLimit from 'express-rate-limit'
          // const loginLimiter = rateLimit({
          //   windowMs: 5 * 60 * 1000, // 5 phút
          //   max: 10, // tối đa 10 lần
          //   message: 'Too many login attempts, please try again later.'
          // })
          // app.use('/graphql', (req, res, next) => {
          //   if (req.body?.operationName === 'LoginUser') {
          //     return loginLimiter(req, res, next)
          //   }
          //   next()
          // })
          return { req, res }
        }
        const authHeader = req.headers.authorization || ''
        if (!authHeader.startsWith('Bearer ')) {
          throw new GraphQLError('Error: TOKEN_NOT_PROVIDED', {
            extensions: {
              code: 'UNAUTHENTICATED',
              http: { status: 401 }
            }
          })
        }
        const token = authHeader.slice(7)
        try {
          const decoded = await verifyToken(token)
          return { req, res, user: decoded }
          //return { req, res, user: decoded }
        } catch (error: any) {
          let message: string
          if (error === 'Error: TokenExpiredError') {
            message = 'TOKEN_EXPRIRED'
          } else if (error === 'Error: JsonWebTokenError') {
            message = 'INVALID_TOKEN'
          } else {
            message = 'ORDER_TOKEN'
          }
          throw new GraphQLError(message, {
            extensions: {
              code: 'UNAUTHENTICATED',
              http: { status: 401 }
            }
          })
        }
      }
    })
  )

  // 5. Đọc key và cert để tạo server HTTPS
  //console.log('📂 Current working directory:', process.cwd())

  let httpsOptions
  try {
    // Sử dụng path.join để đảm bảo đường dẫn tương thích trên macOS
    const keyPath = path.resolve(__dirname, '../certs', 'key.pem')
    const certPath = path.resolve(__dirname, '../certs', 'cert.pem')
    // Kiểm tra xem file có tồn tại không
    if (!fs.existsSync(keyPath) || !fs.existsSync(certPath)) {
      throw new Error('SSL certificate or key file not found')
    }

    httpsOptions = {
      key: fs.readFileSync(keyPath),
      cert: fs.readFileSync(certPath)
    }
  } catch (error) {
    //console.error('❌ Error loading SSL certificates:', error)
    process.exit(1) // Thoát nếu không đọc được chứng chỉ
  }

  const httpsServer = https.createServer(httpsOptions, app)

  //const PORT = 4000
  httpsServer.listen(configData.server.port, configData.server.host, () => {
    console.log(`🚀 HTTPS server đang chạy tại https://localhost:${configData.server.port}/graphql`)
    //console.log('🌐 Try accessing it in your browser or use a GraphQL client')
  })

  // Xử lý lỗi server
  httpsServer.on('error', (error) => {
    //console.error('❌ Server error:', error)
    if ((error as any).code === 'EADDRINUSE') {
      //console.error(`Port ${PORT} is already in use. Try a different port.`)
    }
  })
  await connectDB()
}

export default startServer
