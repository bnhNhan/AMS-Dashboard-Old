import jwt from 'jsonwebtoken'

const SECRET_KEY = process.env.JWT_SECRET_KEY || '123456'
const REFRESH_TOKEN = process.env.JWT_REFRESH_KEY || '123456789'

import { userRuleType } from '@/models/user'

interface User {
  rule: userRuleType // Thêm trường role
  userId: string
}

const generateToken = (user: User) => {
  try {
    const { userId, rule } = user // Lấy userId và role từ đối tượng user
    const payload = { userId, rule } // Thêm role vào payload
    //const options: jwt.SignOptions = { expiresIn: '30s' } // Token hết hạn sau 30 giây
    //const refreshToken = jwt.sign(payload, REFRESH_TOKEN, { expiresIn: expiresIn });
    const accessToken = jwt.sign(payload, SECRET_KEY, { expiresIn: '15s' })
    const refreshToken = jwt.sign(payload, REFRESH_TOKEN, { expiresIn: '7d' })
    return { accessToken, refreshToken }
  } catch (error) {
    console.error('Error generating JWT:', error)
    throw new Error('AUTH_TOKEN_ERROR') // Hoặc xử lý tùy theo logic ứng dụng
  }
}

// Xác minh token
const verifyToken = (token: string): any => {
  try {
    return jwt.verify(token, SECRET_KEY)
  } catch (error) {
    // Kiểm tra xem error có phải là instance của Error không
    if (error instanceof Error) {
      // Phân biệt các loại lỗi JWT
      throw new Error(error.name)
    }
    // Nếu không phải lỗi JWT tiêu chuẩn
    throw new Error('OTHER_ERROW')
  }
}
const verifyRefreshToken = (token: string): any => {
  try {
    return jwt.verify(token, REFRESH_TOKEN)
  } catch (error) {
    throw new Error('Invalid refresh token')
  }
}

export { generateToken, verifyToken, verifyRefreshToken }
