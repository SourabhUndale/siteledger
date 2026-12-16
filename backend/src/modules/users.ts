import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { allow } from '../middleware/auth.js'
import { Session, User } from '../models/index.js'
import * as s from '../schemas.js'
import { ApiError, notFound } from '../utils/errors.js'
import { userOut } from '../utils/serialize.js'
import { audit } from '../utils/audit.js'

export const usersRouter = Router()
usersRouter.use(allow('user:manage'))

usersRouter.get('/', async (_req, res) => { res.json((await User.find().sort({ name: 1 })).map(userOut)) })

usersRouter.post('/', async (req, res) => {
  const { password, ...data } = s.userCreate.parse(req.body)
  const user = await User.create({ ...data, passwordHash: await bcrypt.hash(password, 12) })
  await audit(req, 'user.create', user._id, { role: user.role })
  res.status(201).json(userOut(user))
})

usersRouter.patch('/:userId', async (req, res) => {
  const { password, ...data } = s.userUpdate.parse(req.body)
  const user = await User.findById(s.objectId.parse(req.params.userId))
  if (!user) throw notFound('User')
  if (user.id === req.user.id && (data.active === false || (data.role && data.role !== 'admin')))
    throw new ApiError(400, 'SELF_LOCKOUT', 'You cannot remove your own admin access')
  user.set(data)
  if (password) { user.passwordHash = await bcrypt.hash(password, 12); user.tokenVersion += 1 }
  await user.save()
  if (password || data.active === false) await Session.deleteMany({ userId: user._id })
  await audit(req, 'user.update', user._id, { ...data, passwordReset: !!password })
  res.json(userOut(user))
})
