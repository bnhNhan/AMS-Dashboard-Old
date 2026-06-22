import { Request, Response, NextFunction } from 'express'
import { verifyToken } from './jwt'

export const authMiddleware = (req: Request, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.replace('Bearer ', '')

  if (token) {
    const user = verifyToken(token)
    if (user) {
      ;(req as any).user = user
    }
  }
  next()
}
