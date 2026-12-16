import type { ErrorRequestHandler } from 'express'
import mongoose from 'mongoose'
import multer from 'multer'
import { ZodError } from 'zod'
import { ApiError } from '../utils/errors.js'

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  let status = 500, code = 'INTERNAL', message = 'Something went wrong'
  if (err instanceof ApiError) ({ status, code, message } = err)
  else if (err instanceof ZodError) { status = 400; code = 'VALIDATION'; message = err.issues.map(i => `${i.path.join('.') || 'body'}: ${i.message}`).join('; ') }
  else if (err instanceof multer.MulterError) { status = 413; code = 'UPLOAD'; message = 'Please choose an image or PDF under 4 MB.' }
  else if (err instanceof mongoose.Error.VersionError) { status = 409; code = 'CONFLICT'; message = 'This record was changed by someone else. Reload and try again.' }
  else if (err?.code === 11000) { status = 409; code = 'DUPLICATE'; message = 'This record already exists' }
  else if (err?.status >= 400 && err.status < 500) { status = err.status; code = 'BAD_REQUEST'; message = 'Invalid request' }
  if (status === 500) console.error(err)
  res.status(status).json({ error: { code, message } })
}
