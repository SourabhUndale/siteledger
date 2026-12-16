import { randomUUID } from 'node:crypto'
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { env } from '../env.js'
import { ApiError } from './errors.js'

export const MAX_BILL = 4 * 1024 * 1024
/** Trust the file's first bytes, never the name or the browser's content type. */
function sniff(b: Buffer) {
  const hex = b.subarray(0, 4).toString('hex')
  if (hex === '89504e47') return 'image/png'
  if (hex.startsWith('ffd8ff')) return 'image/jpeg'
  if (hex === '47494638') return 'image/gif'
  if (hex === '25504446') return 'application/pdf'
  if (b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return 'image/webp'
  return null
}
export const billPath = (file: string) => path.resolve(env.UPLOAD_DIR, path.basename(file))
export async function saveBill(buffer: Buffer, name: string) {
  const mime = sniff(buffer)
  if (!mime || buffer.length > MAX_BILL) throw new ApiError(400, 'UPLOAD', 'Please choose an image or PDF under 4 MB.')
  const file = randomUUID()
  await mkdir(env.UPLOAD_DIR, { recursive: true })
  await writeFile(billPath(file), buffer)
  return { name: name.slice(0, 200), mime, file }
}
export const removeBill = (file: string) => unlink(billPath(file)).catch(() => {})
export const billDataUrl = async (b: { mime?: string | null; file?: string | null }) =>
  `data:${b.mime};base64,${(await readFile(billPath(b.file!))).toString('base64')}`
