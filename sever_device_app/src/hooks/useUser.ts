import clientApollo from '@/apollo'

import { USER_LOGIN_MUTATION } from '@/graphql/mutations/user'

const useUser = {
  loginUser: async (username: string, password: string, side: string) => {
    try {
      const data = await clientApollo.request<any>(USER_LOGIN_MUTATION, {
        username: username,
        password: password,
        side: side
      })
      if (data?.loginUser?.code === 200) {
        return {
          message: 'success',
          data: data.loginUser.data,
          code: data.loginUser.code
        }
      }
    } catch (error) {
      console.log('error', error)
      return {
        message: 'error',
        data: null,
        code: 500
      }
    }
  }
}

export default useUser
