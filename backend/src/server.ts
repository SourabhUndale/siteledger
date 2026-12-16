import mongoose from 'mongoose'
import { app } from './app.js'
import { env } from './env.js'

await mongoose.connect(env.MONGO_URI)
const server = app.listen(env.PORT, () => console.log(`API on https://siteledger-brown.vercel.app/:${env.PORT}`))
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(() => mongoose.disconnect().then(() => process.exit(0))))
