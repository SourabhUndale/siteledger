import type { Request } from 'express'
import { Audit } from '../models/index.js'
export const audit = (req: Request, action: string, entityId: import("mongoose").Types.ObjectId, details?: unknown) =>
  Audit.create({ projectId: req.project?._id, actorId: req.user._id, action, entityId, details })
