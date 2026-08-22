import bcrypt from 'bcrypt'
import { db } from '../config/db.js'
import { createToken } from '../utils/jwt.js'

const userFields = `
  id,
  employee_id,
  email,
  password_hash,
  role,
  email_verified,
  created_at,
  updated_at
`

export async function findUserByEmail(email) {
  const [rows] = await db.execute(
    `SELECT ${userFields} FROM users WHERE email = ? LIMIT 1`,
    [email],
  )

  return rows[0] || null
}

export async function findUserByEmployeeId(employeeId) {
  const [rows] = await db.execute(
    `SELECT ${userFields} FROM users WHERE employee_id = ? LIMIT 1`,
    [employeeId],
  )

  return rows[0] || null
}

export function hashPassword(password) {
  return bcrypt.hash(password, 10)
}

export function comparePassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash)
}

export function generateJwt(user) {
  return createToken(user)
}
