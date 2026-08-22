import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

function getJwtSecret() {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET is not configured')
  }

  return env.jwtSecret
}

export function createToken(user) {
  const payload = {
    userId: user.id,
    employeeId: user.employee_id,
    email: user.email,
    role: user.role,
    purpose: 'authentication',
  }

  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: env.jwtExpiresIn,
  })
}

export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret())
}

export function createEmailVerificationToken(userId) {
  return jwt.sign(
    {
      userId,
      purpose: 'email_verification',
    },
    getJwtSecret(),
    { expiresIn: '30m' },
  )
}
