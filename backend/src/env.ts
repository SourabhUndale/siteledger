import { z } from 'zod'

export const env = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  MONGO_URI: z.string().min(1),
  JWT_SECRET: z.string().min(32),
  UPLOAD_DIR: z.string().default('./uploads')
}).parse(process.env)
