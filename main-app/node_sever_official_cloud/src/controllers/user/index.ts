import { ObjectId } from 'mongodb'
import { hashPassword, comparePasswords } from '../../middlewares/bcrypt'
import { generateToken } from '../../middlewares/jwt'

import { userModel, userRuleModel, userType, userRuleType, FacilityType } from '../../models/user'
import { ApolloContext } from '@/types/apollo'

import { facilityModel } from '@/models/facility'

const resolversUser = {
  Query: {
    getAllUser: async (_: any, args: { _id: string }) => {
      //getAllUser: async (_: any, args: { _id: string }, context: ApolloContext) => {
      try {
        const collection = await userModel()
        const users = await collection.find({ parentId: args._id }, { projection: { password: 0 } }).toArray()
        return {
          message: 'Get all user successfully',
          data: users,
          code: 200
        }
      } catch {
        return {
          message: 'Failed to find users',
          data: null,
          code: 500
        }
      }
    }
  },
  Mutation: {
    loginUser: async (_: any, args: { username: string; password: string; side: string }, context: ApolloContext) => {
      try {
        const collection = await userModel()

        //console.log('context', context.req.headers['x-lang'])

        //console.log('aargs', args)
        const userWithRule = await collection
          .aggregate([
            { $match: { username: args.username, side: args.side } },
            {
              $lookup: {
                from: 'userRule',
                localField: 'rule',
                foreignField: '_id',
                as: 'rule'
              }
            },
            {
              $unwind: {
                path: '$rule',
                preserveNullAndEmptyArrays: true
              }
            },
            {
              $lookup: {
                from: 'facility',
                localField: 'facility',
                foreignField: '_id',
                as: 'facility'
              }
            },
            {
              $unwind: {
                path: '$facility',
                preserveNullAndEmptyArrays: true
              }
            },
            {
              $project: {
                'facility._id': 0, // LOẠI BỎ CÁC PHẦN TỬ KO LẤY
                'facility.rootId': 0,
                'facility.adminId': 0,
                'facility.createdAt': 0,
                'facility.updatedAt': 0,
                'facility.createdBy': 0,
                'facility.updatedBy': 0
              }
            }
          ])
          .toArray()

        //console.log('userWithRule', userWithRule)
        const user = userWithRule[0]
        if (!user) {
          return {
            message: 'Invalid credentials',
            data: null,
            code: 401
          }
        }
        const validPassword = await comparePasswords(args.password, user.password)
        if (validPassword) {
          // Generate JWT token
          const token = generateToken({
            userId: user._id.toString(),
            rule: user.rule
          })
          context.res.cookie('refreshToken', token.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 60 * 24 * 60 * 60 * 1000 // 60 ngày
          })

          const { password, createdAt, updatedAt, ...userWithoutPassword } = user

          //console.log('userWithoutPassword', userWithoutPassword)

          return {
            message: 'Login successful',
            code: 200,
            data: userWithoutPassword,
            token: token.accessToken
          }
        }
        return {
          message: 'Password is incorrect',
          data: null,
          code: 401
        }
      } catch (error) {
        console.error('Error finding user:', error)
        return {
          message: 'Failed to login',
          data: null,
          code: 500
        }
      }
    },
    registerUser: async (_: any, args: userType & { createFact: boolean }) => {
      try {
        //console.log('args', args)
        const collectionUser = await userModel()
        // check user existing
        const existingUser = await collectionUser.findOne({ username: args.username })
        if (existingUser) {
          return {
            message: 'User already exists',
            data: null,
            code: 409
          }
        }
        if (args.createFact) {
          const rootId = new ObjectId()
          const adminId = new ObjectId()
          const userId = new ObjectId()
          const facilityId = new ObjectId()
          const ruleId = new ObjectId()

          const collectionRule = await userRuleModel()

          const newRule: userRuleType = {
            _id: ruleId,
            name: 'root',
            description: 'none',
            type: 'root',
            rootId: rootId,
            adminId: adminId,
            read: true, // đọc dữ liệu từ thiết bị
            write: true, // ghi dữ liệu vào thiết bị
            delete: true, // xoá thiết bị
            add: true, // thêm thiết bị
            edit: true, // chỉnh sửa thiết bị
            createdAt: new Date(),
            updatedAt: new Date(),
            createdBy: rootId,
            updatedBy: rootId
          }
          await collectionRule.insertOne(newRule)

          const collectionFacility = await facilityModel()

          const resultNewFacility = await collectionFacility.insertOne({
            _id: facilityId,
            rootId: rootId,
            adminId: adminId,
            language: args.facility.language,
            unit: args.facility.unit,
            energy: args.facility.energy,
            alert: args.facility.alert,
            createdAt: new Date(),
            updatedAt: new Date(),
            createdBy: rootId,
            updatedBy: rootId
          })

          const resultNewUserRoot = await collectionUser.insertOne({
            _id: rootId,
            password: await hashPassword(args.password),
            username: args.username,
            side: 'root',
            level: 0,
            facility: facilityId,
            children: [adminId],
            rule: ruleId,
            createdAt: new Date(),
            updatedAt: new Date(),
            createdBy: rootId,
            updatedBy: rootId
          })

          const resultNewUserAdmin = await collectionUser.insertOne({
            _id: adminId,
            password: await hashPassword(args.password),
            username: args.username.replace(/@/, '1@'),
            side: 'admin',
            level: 1,
            rootId: rootId,
            facility: facilityId,
            children: [userId],
            rule: ruleId,
            createdAt: new Date(),
            updatedAt: new Date(),
            createdBy: rootId,
            updatedBy: rootId
          })

          const resultNewUser = await collectionUser.insertOne({
            _id: userId,
            password: await hashPassword(args.password),
            username: args.username.replace(/@/, '2@'),
            side: 'server',
            level: 2,
            rootId: rootId,
            adminId: adminId,
            facility: facilityId,
            rule: ruleId,
            createdAt: new Date(),
            updatedAt: new Date(),
            createdBy: adminId,
            updatedBy: adminId
          })
          return {
            message: 'User created successfully',
            data: resultNewUser,
            code: 201
          }
        }
      } catch (error) {
        console.error('Error creating user:', error)
        return {
          message: 'Failed to create user',
          data: null,
          code: 500
        }
      }
    },
    changePassword: async (_: any, args: { email: string; oldPassword: string; newPassword: string }) => {
      try {
        const collectionUser = await userModel()
        const user = await collectionUser.findOne({ username: args.email })
        if (!user) {
          return {
            message: 'User not found',
            data: null,
            code: 404
          }
        }
        const validPassword = await comparePasswords(args.oldPassword, user.password)
        if (validPassword) {
          const newPassword = await hashPassword(args.newPassword)
          await collectionUser.updateOne({ _id: user._id }, { $set: { password: newPassword } })
          return {
            message: 'Password changed successfully',
            data: user,
            code: 200
          }
        }
        return {
          message: 'Password is incorrect',
          data: null,
          code: 401
        }
      } catch (error) {
        console.error('Error changing password:', error)
        return {
          message: 'Failed to change password',
          data: null,
          code: 500
        }
      }
    }
  }
}

export default resolversUser
