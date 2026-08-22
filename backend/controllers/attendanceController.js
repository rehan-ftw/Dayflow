import {
  AttendanceConflictError,
  AttendanceNotFoundError,
  EmployeeNotFoundError,
  checkIn,
  checkOut,
  getAttendanceForDate,
  getRecentAttendanceForUser,
  getTodayAttendanceForUser,
} from '../services/attendanceService.js'

const datePattern = /^\d{4}-\d{2}-\d{2}$/

function isValidDate(value) {
  if (!datePattern.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function handleAttendanceError(error, response) {
  if (error instanceof EmployeeNotFoundError || error instanceof AttendanceNotFoundError) {
    return response.status(404).json({ message: error.message })
  }

  if (error instanceof AttendanceConflictError) {
    return response.status(409).json({ message: error.message })
  }

  console.error('Attendance operation failed')
  return response.status(500).json({ message: 'Unable to complete attendance action' })
}

export async function checkInAttendance(request, response) {
  try {
    const attendance = await checkIn(request.user.userId)
    return response.status(201).json({ attendance })
  } catch (error) {
    return handleAttendanceError(error, response)
  }
}

export async function checkOutAttendance(request, response) {
  try {
    const attendance = await checkOut(request.user.userId)
    return response.json({ attendance })
  } catch (error) {
    return handleAttendanceError(error, response)
  }
}

export async function getTodayAttendance(request, response) {
  try {
    if (request.user.role === 'HR') {
      const date = new Date().toISOString().slice(0, 10)
      return response.json(await getAttendanceForDate(date))
    }

    const attendance = await getTodayAttendanceForUser(request.user.userId)
    return response.json({ attendance })
  } catch (error) {
    return handleAttendanceError(error, response)
  }
}

export async function getAttendanceHistory(request, response) {
  try {
    const records = await getRecentAttendanceForUser(request.user.userId)
    return response.json({ records })
  } catch (error) {
    return handleAttendanceError(error, response)
  }
}

export async function getHrAttendance(request, response) {
  const date = request.query.date || new Date().toISOString().slice(0, 10)

  if (!isValidDate(date)) {
    return response.status(400).json({ message: 'date must be a valid YYYY-MM-DD value' })
  }

  try {
    return response.json(await getAttendanceForDate(date))
  } catch (error) {
    return handleAttendanceError(error, response)
  }
}
