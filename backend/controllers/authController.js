import {
  comparePassword,
  DepartmentNotFoundError,
  DuplicateUserError,
  findUserByEmail,
  findUserById,
  generateJwt,
  getSafeUser,
  markEmailAsVerified,
  registerUser,
} from '../services/authService.js'
import { verifyToken } from '../utils/jwt.js'
import { sendVerificationEmail } from '../utils/email.js'
import { env } from '../config/env.js'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const phonePattern = /^[0-9+()\-\s]{7,20}$/

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00Z`)

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  )
}

function getSignupData(body = {}) {
  const departmentId =
    body.departmentId === undefined || body.departmentId === null || body.departmentId === ''
      ? null
      : Number(body.departmentId)

  return {
    employeeId: typeof body.employeeId === 'string' ? body.employeeId.trim() : '',
    email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : '',
    password: typeof body.password === 'string' ? body.password : '',
    role: typeof body.role === 'string' ? body.role.trim() : '',
    firstName: typeof body.firstName === 'string' ? body.firstName.trim() : '',
    lastName: typeof body.lastName === 'string' ? body.lastName.trim() : '',
    phone: typeof body.phone === 'string' ? body.phone.trim() : '',
    address: typeof body.address === 'string' ? body.address.trim() : '',
    designation: typeof body.designation === 'string' ? body.designation.trim() : '',
    departmentId,
    joiningDate: typeof body.joiningDate === 'string' ? body.joiningDate.trim() : '',
  }
}

function validateSignupData(data) {
  const errors = []

  if (!data.employeeId) errors.push('employeeId is required')
  if (!emailPattern.test(data.email)) errors.push('A valid email is required')
  if (!data.password) {
    errors.push('password is required')
  } else if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(data.password)) {
    errors.push('password must be at least 8 characters and include a letter and a number')
  }
  if (!['Employee', 'HR'].includes(data.role)) {
    errors.push('role must be Employee or HR')
  }
  if (!data.firstName) errors.push('firstName is required')
  if (!data.lastName) errors.push('lastName is required')
  if (!phonePattern.test(data.phone)) errors.push('A valid phone number is required')
  if (!data.address) errors.push('address is required')
  if (!data.designation) errors.push('designation is required')
  if (!isValidDate(data.joiningDate)) errors.push('A valid joiningDate is required')
  if (
    data.departmentId !== null &&
    (!Number.isInteger(data.departmentId) || data.departmentId < 1)
  ) {
    errors.push('departmentId must be a positive integer')
  }

  return errors
}

export async function signup(request, response) {
  const signupData = getSignupData(request.body)
  const validationErrors = validateSignupData(signupData)

  if (validationErrors.length > 0) {
    return response.status(400).json({
      message: 'Validation failed',
      errors: validationErrors,
    })
  }

  try {
    const { user, verificationToken } = await registerUser(signupData)
    const verificationUrl = `${env.frontendUrl}/verify-email?token=${encodeURIComponent(verificationToken)}`

    try {
      await sendVerificationEmail({ email: user.email, verificationUrl })
    } catch (_error) {
      console.error('Verification email could not be sent')
    }

    return response.status(201).json({
      message: 'Signup successful. Please verify your email before logging in.',
      user: getSafeUser(user),
    })
  } catch (error) {
    if (error instanceof DuplicateUserError) {
      return response.status(409).json({ message: error.message })
    }

    if (error instanceof DepartmentNotFoundError) {
      return response.status(400).json({ message: 'The selected department does not exist' })
    }

    console.error('Signup failed')
    return response.status(500).json({ message: 'Unable to complete signup' })
  }
}

export async function verifyEmail(request, response) {
  const token = typeof request.body?.token === 'string' ? request.body.token.trim() : ''

  if (!token) {
    return response.status(400).json({ message: 'Verification token is required' })
  }

  let payload

  try {
    payload = verifyToken(token)
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return response.status(400).json({ message: 'Verification token has expired' })
    }

    return response.status(400).json({ message: 'Invalid verification token' })
  }

  if (payload.purpose !== 'email_verification' || !payload.userId) {
    return response.status(400).json({ message: 'Invalid verification token' })
  }

  try {
    const user = await findUserById(payload.userId)

    if (!user) {
      return response.status(404).json({ message: 'User account not found' })
    }

    if (user.email_verified) {
      return response.status(400).json({ message: 'Email is already verified' })
    }

    await markEmailAsVerified(user.id)
    return response.json({ message: 'Email verified successfully' })
  } catch (_error) {
    console.error('Email verification failed')
    return response.status(500).json({ message: 'Unable to verify email' })
  }
}

export async function login(request, response) {
  const email = typeof request.body?.email === 'string'
    ? request.body.email.trim().toLowerCase()
    : ''
  const password = typeof request.body?.password === 'string' ? request.body.password : ''

  if (!emailPattern.test(email) || !password) {
    return response.status(400).json({ message: 'A valid email and password are required' })
  }

  try {
    const user = await findUserByEmail(email)

    if (!user || !(await comparePassword(password, user.password_hash))) {
      return response.status(401).json({ message: 'Invalid email or password' })
    }

    if (!user.email_verified) {
      return response.status(403).json({ message: 'Please verify your email before logging in' })
    }

    return response.json({
      message: 'Login successful',
      token: generateJwt(user),
      user: getSafeUser(user),
    })
  } catch (_error) {
    console.error('Login failed')
    return response.status(500).json({ message: 'Unable to complete login' })
  }
}

export async function getMe(request, response) {
  try {
    const user = await findUserById(request.user.userId)

    if (!user) {
      return response.status(401).json({ message: 'Authentication required' })
    }

    return response.json(getSafeUser(user))
  } catch (_error) {
    console.error('Authenticated user lookup failed')
    return response.status(500).json({ message: 'Unable to load authenticated user' })
  }
}

export function employeeTest(_request, response) {
  return response.json({ message: 'Employee access granted' })
}

export function hrTest(_request, response) {
  return response.json({ message: 'HR access granted' })
}
