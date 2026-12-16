import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import { authenticate } from './middleware/auth.js'
import { errorHandler } from './middleware/error.js'
import { authRouter } from './modules/auth.js'
import { projectsRouter } from './modules/projects.js'
import { usersRouter } from './modules/users.js'
import { notFound } from './utils/errors.js'

export const app = express()
app.set('trust proxy', 'loopback') // behind Nginx on the same server
app.use(helmet())
app.use(cookieParser())
// restore has its own larger parser, after the permission check
const json = express.json({ limit: '100kb' })
app.use((req, res, next) => /\/restore\/?$/i.test(req.path) ? next() : json(req, res, next))

app.get('/api/v1/health', (_req, res) => { res.json({ ok: true }) })
app.use('/api/v1/auth', authRouter)
app.use('/api/v1/users', authenticate, usersRouter)
app.use('/api/v1/projects', authenticate, projectsRouter)
app.use(() => { throw notFound('Route') })
app.use(errorHandler)
