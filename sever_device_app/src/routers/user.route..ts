import { loginUser } from '@/controllers/user/user.controller'
import { Router } from 'express'
//import { getAllUsers, createUser } from '../controllers/user.controller'

const userRouter = Router()

userRouter.post('/login', loginUser)

export default userRouter
