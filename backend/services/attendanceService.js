import { db } from '../config/db.js'

export class EmployeeNotFoundError extends Error {
  constructor() {
    super('Employee record not found')
    this.name = 'EmployeeNotFoundError'
    this.code = 'EMPLOYEE_NOT_FOUND'
  }
}

export class AttendanceNotFoundError extends Error {
  constructor() {
    super('Attendance record not found')
    this.name = 'AttendanceNotFoundError'
    this.code = 'ATTENDANCE_NOT_FOUND'
  }
}

export class AttendanceConflictError extends Error {
  constructor(message) {
    super(message)
    this.name = 'AttendanceConflictError'
    this.code = 'ATTENDANCE_CONFLICT'
  }
}

export async function findEmployeeByUserId(userId, connection = db) {
  const [rows] = await connection.execute(
    `SELECT
       e.id,
       e.user_id,
       e.department_id,
       e.first_name,
       e.last_name,
       d.name AS department_name
     FROM employees e
     LEFT JOIN departments d ON d.id = e.department_id
     WHERE e.user_id = ?
     LIMIT 1`,
    [userId],
  )

  return rows[0] || null
}

async function requireEmployee(userId, connection = db) {
  const employee = await findEmployeeByUserId(userId, connection)

  if (!employee) {
    throw new EmployeeNotFoundError()
  }

  return employee
}

async function findAttendanceById(attendanceId, connection = db) {
  const [rows] = await connection.execute(
    `SELECT
       a.id,
       DATE_FORMAT(a.attendance_date, '%Y-%m-%d') AS attendanceDate,
       TIME_FORMAT(a.check_in, '%h:%i %p') AS checkIn,
       TIME_FORMAT(a.check_out, '%h:%i %p') AS checkOut,
       a.status
     FROM attendance a
     WHERE a.id = ?
     LIMIT 1`,
    [attendanceId],
  )

  return rows[0] || null
}

async function findTodayAttendanceForEmployee(employeeId, connection = db) {
  const [rows] = await connection.execute(
    `SELECT
       a.id,
       DATE_FORMAT(a.attendance_date, '%Y-%m-%d') AS attendanceDate,
       TIME_FORMAT(a.check_in, '%h:%i %p') AS checkIn,
       TIME_FORMAT(a.check_out, '%h:%i %p') AS checkOut,
       a.status
     FROM attendance a
     WHERE a.employee_id = ? AND a.attendance_date = CURDATE()
     LIMIT 1`,
    [employeeId],
  )

  return rows[0] || null
}

export async function checkIn(userId) {
  const employee = await requireEmployee(userId)

  try {
    const [result] = await db.execute(
      `INSERT INTO attendance
        (employee_id, attendance_date, check_in, status)
       VALUES (?, CURDATE(), CURTIME(), 'Present')`,
      [employee.id],
    )

    return findAttendanceById(result.insertId)
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new AttendanceConflictError('You have already checked in today')
    }

    throw error
  }
}

export async function checkOut(userId) {
  const employee = await requireEmployee(userId)
  const attendance = await findTodayAttendanceForEmployee(employee.id)

  if (!attendance) {
    throw new AttendanceNotFoundError()
  }

  if (!attendance.checkIn) {
    throw new AttendanceConflictError('You must check in before checking out')
  }

  if (attendance.checkOut) {
    throw new AttendanceConflictError('You have already checked out today')
  }

  await db.execute(
    'UPDATE attendance SET check_out = CURTIME() WHERE id = ?',
    [attendance.id],
  )

  return findAttendanceById(attendance.id)
}

export async function getTodayAttendanceForUser(userId) {
  const employee = await requireEmployee(userId)
  return findTodayAttendanceForEmployee(employee.id)
}

export async function getRecentAttendanceForUser(userId) {
  const employee = await requireEmployee(userId)
  const [rows] = await db.execute(
    `SELECT
       a.id,
       DATE_FORMAT(a.attendance_date, '%Y-%m-%d') AS attendanceDate,
       TIME_FORMAT(a.check_in, '%h:%i %p') AS checkIn,
       TIME_FORMAT(a.check_out, '%h:%i %p') AS checkOut,
       a.status
     FROM attendance a
     WHERE a.employee_id = ?
     ORDER BY a.attendance_date DESC
     LIMIT 10`,
    [employee.id],
  )

  return rows
}

export async function getAttendanceForDate(date) {
  const [rows] = await db.execute(
    `SELECT
       u.employee_id AS employeeCode,
       CONCAT(e.first_name, ' ', e.last_name) AS employeeName,
       COALESCE(d.name, 'Unassigned') AS department,
       CASE
         WHEN a.status = 'Leave' THEN 'On leave'
         WHEN a.status IS NOT NULL THEN a.status
         WHEN lr.id IS NOT NULL THEN 'On leave'
         ELSE 'Absent'
       END AS status,
       TIME_FORMAT(a.check_in, '%h:%i %p') AS checkIn,
       TIME_FORMAT(a.check_out, '%h:%i %p') AS checkOut
     FROM employees e
     INNER JOIN users u ON u.id = e.user_id
     LEFT JOIN departments d ON d.id = e.department_id
     LEFT JOIN attendance a
       ON a.employee_id = e.id AND a.attendance_date = ?
     LEFT JOIN (
       SELECT DISTINCT employee_id, id
       FROM leave_requests
       WHERE status = 'Approved'
         AND start_date <= ?
         AND end_date >= ?
     ) lr ON lr.employee_id = e.id
     ORDER BY e.first_name, e.last_name`,
    [date, date, date],
  )

  const summary = rows.reduce((result, row) => {
    if (row.status === 'Present') result.present += 1
    if (row.status === 'Absent') result.absent += 1
    if (row.status === 'On leave') result.onLeave += 1
    return result
  }, { present: 0, absent: 0, onLeave: 0 })

  return { date, summary, records: rows }
}
