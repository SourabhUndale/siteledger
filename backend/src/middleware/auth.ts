import type { RequestHandler } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../env.js'
import { Project, User, type ProjectDoc, type UserDoc } from '../models/index.js'
import { can, type Permission, type Role } from '../permissions.js'
import { objectId } from '../schemas.js'
import { ApiError, forbidden, notFound } from '../utils/errors.js'

declare global { namespace Express { interface Request { user: UserDoc; project: ProjectDoc } } }
const unauthorized = () => new ApiError(401, 'UNAUTHORIZED', 'Please sign in again')

export const authenticate: RequestHandler = async (req, _res, next) => {
  let payload: { sub?: string; tv?: number }
  try { payload = jwt.verify(req.headers.authorization?.replace(/^Bearer /, '') ?? '', env.JWT_SECRET, { algorithms: ['HS256'] }) as typeof payload }
  catch { throw unauthorized() }
  // read the user on every request so role changes and deactivation apply at once
  const user = await User.findById(payload.sub)
  if (!user || !user.active || user.tokenVersion !== payload.tv) throw unauthorized()
  req.user = user
  next()
}

export const allow = (p: Permission): RequestHandler => (req, _res, next) => {
  if (!can(req.user.role as Role, p)) throw forbidden()
  next()
}

/** Admins see every project, others only those they belong to. 404 hides that a project exists. */
export const projectAccess: RequestHandler = async (req, _res, next) => {
  const pid = objectId.parse(req.params.projectId)
  const project = await Project.findOne({ _id: pid, ...(req.user.role === 'admin' ? {} : { members: req.user._id }) })
  if (!project) throw notFound('Project')
  req.project = project
  next()
}
