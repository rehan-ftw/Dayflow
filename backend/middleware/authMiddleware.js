import { verifyToken } from '../utils/jwt.js'

export function authMiddleware(request, response, next) {
  const authorizationHeader = request.headers.authorization

  if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
    return response.status(401).json({ message: 'Authentication required' })
  }

  const token = authorizationHeader.slice(7).trim()

  if (!token) {
    return response.status(401).json({ message: 'Authentication required' })
  }

  try {
    const payload = verifyToken(token)

    if (payload.purpose !== 'authentication') {
      return response.status(401).json({ message: 'Invalid or expired token' })
    }

    request.user = {
      userId: payload.userId,
      employeeId: payload.employeeId,
      email: payload.email,
      role: payload.role,
    }

    return next()
  } catch (_error) {
    return response.status(401).json({ message: 'Invalid or expired token' })
  }
}
