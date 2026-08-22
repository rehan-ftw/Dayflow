import bcrypt from 'bcrypt'
import { db } from '../config/db.js'
import { createEmailVerificationToken, createToken } from '../utils/jwt.js'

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

export class DuplicateUserError extends Error {
  constructor(field) {
    super(`A user with this ${field} already exists`)
    this.name = 'DuplicateUserError'
    this.code = 'DUPLICATE_USER'
    this.field = field
  }
}

export class DepartmentNotFoundError extends Error {
  constructor() {
    super('Department not found')
    this.name = 'DepartmentNotFoundError'
    this.code = 'DEPARTMENT_NOT_FOUND'
  }
}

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

export async function findUserById(userId) {
  const [rows] = await db.execute(
    `SELECT ${userFields} FROM users WHERE id = ? LIMIT 1`,
    [userId],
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

export function getSafeUser(user) {
  return {
    id: user.id,
    employeeId: user.employee_id,
    email: user.email,
    role: user.role,
  }
}

export async function registerUser({
  employeeId,
  email,
  password,
  role,
  firstName,
  lastName,
  phone,
  address,
  designation,
  departmentId,
  joiningDate,
}) {
  const connection = await db.getConnection()

  try {
    await connection.beginTransaction()

    const [duplicateRows] = await connection.execute(
      'SELECT email, employee_id FROM users WHERE email = ? OR employee_id = ? LIMIT 1',
      [email, employeeId],
    )

    if (duplicateRows.length > 0) {
      const duplicate = duplicateRows[0]
      throw new DuplicateUserError(
        String(duplicate.email).toLowerCase() === email
          ? 'email'
          : 'employee ID',
      )
    }

    if (departmentId !== null) {
      const [departmentRows] = await connection.execute(
        'SELECT id FROM departments WHERE id = ? LIMIT 1',
        [departmentId],
      )

      if (departmentRows.length === 0) {
        throw new DepartmentNotFoundError()
      }
    }

    const passwordHash = await hashPassword(password)
    const [userResult] = await connection.execute(
      `INSERT INTO users
        (employee_id, email, password_hash, role, email_verified)
       VALUES (?, ?, ?, ?, FALSE)`,
      [employeeId, email, passwordHash, role],
    )

    const userId = userResult.insertId

    await connection.execute(
      `INSERT INTO employees
        (user_id, department_id, first_name, last_name, phone, address, designation, joining_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        departmentId,
        firstName,
        lastName,
        phone,
        address,
        designation,
        joiningDate,
      ],
    )

    const user = {
      id: userId,
      employee_id: employeeId,
      email,
      role,
    }
    const verificationToken = createEmailVerificationToken(userId)

    await connection.commit()

    return { user, verificationToken }
  } catch (error) {
    await connection.rollback().catch(() => {})

    if (error.code === 'ER_DUP_ENTRY') {
      throw new DuplicateUserError('email or employee ID')
    }

    throw error
  } finally {
    connection.release()
  }
}

export async function markEmailAsVerified(userId) {
  await db.execute(
    'UPDATE users SET email_verified = TRUE WHERE id = ?',
    [userId],
  )
}
