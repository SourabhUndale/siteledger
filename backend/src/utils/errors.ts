export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message) }
}
export const notFound = (what = 'Record') => new ApiError(404, 'NOT_FOUND', `${what} not found`)
export const forbidden = () => new ApiError(403, 'FORBIDDEN', 'You do not have permission to do this')
