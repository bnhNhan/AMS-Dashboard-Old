import { Request, Response } from 'express'

import { updateFile } from '@/utils/operation-file'
import useUser from '@/hooks/useUser'

const loginUser = async (req: Request, res: Response) => {
  try {
    const data = req.body
    const result = await useUser.loginUser(data.username, data.password, data.side)
    if (result?.code === 200) {
      await updateFile('config.json', './', 'user', 'userId', result.data._id)
      res.json({
        message: result.message,
        data: result.data,
        code: result.code
      })
    } else {
      res.json({
        message: 'error',
        data: null,
        code: 500
      })
    }
  } catch (error) {
    console.error('❌ Error processing data:', error)
    res.status(500).json({
      message: 'error',
      data: null,
      code: 500
    })
  }
}

export { loginUser }
