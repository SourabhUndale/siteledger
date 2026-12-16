import bcrypt from 'bcryptjs'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { Router, type CookieOptions, type Response } from 'express'
import { rateLimit } from 'express-rate-limit'
import jwt from 'jsonwebtoken'
import { env } from '../env.js'
import { authenticate } from '../middleware/auth.js'
import { Session, User, type UserDoc } from '../models/index.js'
import * as s from '../schemas.js'
import { ApiError } from '../utils/errors.js'
import { userOut } from '../utils/serialize.js'

const COOKIE = 'sl_refresh'
const DAYS_7 = 7 * 864e5
const cookie: CookieOptions = { httpOnly: true, sameSite: 'strict', secure: env.NODE_ENV === 'production', path: '/api/v1/auth' }
const hash = (t: string) => createHash('sha256').update(t).digest('hex')
const DUMMY = bcrypt.hashSync(randomUUID(), 12) // same timing for unknown emails

async function issue(res: Response, user: UserDoc, family: string = randomUUID()) {
  const refresh = randomBytes(32).toString('base64url')
  await Session.create({ userId: user._id, family, tokenHash: hash(refresh), expiresAt: new Date(Date.now() + DAYS_7) })
  res.cookie(COOKIE, refresh, { ...cookie, maxAge: DAYS_7 })
  const accessToken = jwt.sign({ sub: user.id, tv: user.tokenVersion }, env.JWT_SECRET, { expiresIn: '15m' })
  res.json({ accessToken, user: userOut(user) })
}
const expired = () => new ApiError(401, 'UNAUTHORIZED', 'Session expired')

export const authRouter = Router()
const limiter = rateLimit({ windowMs: 15 * 60_000, limit: 20, skipSuccessfulRequests: true, message: { error: { code: 'RATE_LIMITED', message: 'Too many attempts. Try again later.' } } })

authRouter.post('/login', limiter, async (req, res) => {
  const { email, password } = s.login.parse(req.body)
  const user = await User.findOne({ email })
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY)
  if (!user || !ok || !user.active) throw new ApiError(401, 'BAD_CREDENTIALS', 'Email or password is incorrect')
  await issue(res, user)
})

// each refresh token works once; a replay means it leaked, so the whole login is revoked
authRouter.post('/refresh', async (req, res) => {
  const tokenHash = hash(String(req.cookies[COOKIE] ?? ''))
  const session = await Session.findOneAndUpdate({ tokenHash, usedAt: null, expiresAt: { $gt: new Date() } }, { usedAt: new Date() })
  if (!session) {
    const old = await Session.findOne({ tokenHash })
    if (old) await Session.deleteMany({ family: old.family })
    throw expired()
  }
  const user = await User.findById(session.userId)
  if (!user?.active) throw expired()
  await issue(res, user, session.family)
})

authRouter.post('/logout', async (req, res) => {
  const session = await Session.findOne({ tokenHash: hash(String(req.cookies[COOKIE] ?? '')) })
  if (session) await Session.deleteMany({ family: session.family })
  res.clearCookie(COOKIE, cookie).status(204).end()
})

authRouter.get('/me', authenticate, (req, res) => { res.json(userOut(req.user)) })

authRouter.post('/change-password', authenticate, limiter, async (req, res) => {
  const { currentPassword, newPassword } = s.changePassword.parse(req.body)
  if (!await bcrypt.compare(currentPassword, req.user.passwordHash)) throw new ApiError(400, 'BAD_CREDENTIALS', 'Current password is incorrect')
  req.user.passwordHash = await bcrypt.hash(newPassword, 12)
  req.user.tokenVersion += 1
  await req.user.save()
  await Session.deleteMany({ userId: req.user._id })
  await issue(res, req.user)
})
