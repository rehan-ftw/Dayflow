import { db } from '../config/db.js'

export class LeaveEmployeeNotFoundError extends Error {
  constructor() {
    super('Employee record not found')
    this.name = 'LeaveEmployeeNotFoundError'
    this.code = 'EMPLOYEE_NOT_FOUND'
  }
}

export class LeaveTypeNotFoundError extends Error {
  constructor() {
    super('Leave type not found')
    this.name = 'LeaveTypeNotFoundError'
    this.code = 'LEAVE_TYPE_NOT_FOUND'
  }
}

export class LeaveRequestNotFoundError extends Error {
  constructor() {
    super('Leave request not found')
    this.name = 'LeaveRequestNotFoundError'
    this.code = 'LEAVE_REQUEST_NOT_FOUND'
  }
}

export class LeaveRequestConflictError extends Error {
  constructor(message) {
    super(message)
    this.name = 'LeaveRequestConflictError'
    this.code = 'LEAVE_REQUEST_CONFLICT'
  }
}

export class LeaveValidationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'LeaveValidationError'
    this.code = 'INVALID_LEAVE_REQUEST'
  }
}

export class InsufficientLeaveBalanceError extends Error {
  constructor() {
    super('You do not have enough leave balance for this request')
    this.name = 'InsufficientLeaveBalanceError'
    this.code = 'INSUFFICIENT_LEAVE_BALANCE'
  }
}

const paidLeaveTypes = new Set(['Paid', 'Sick'])

function calculateDays(startDate, endDate) {
  const start = new Date(`${startDate}T00:00:00Z`)
  const end = new Date(`${endDate}T00:00:00Z`)
  return Math.floor((end.getTime() - start.getTime()) / 86400000) + 1
}

async function findEmployeeId(userId, connection = db) {
  const [rows] = await connection.execute(
    'SELECT id FROM employees WHERE user_id = ? LIMIT 1',
    [userId],
  )

  if (!rows[0]) throw new LeaveEmployeeNotFoundError()
  return rows[0].id
}

async function findLeaveRequestById(requestId, connection = db) {
  const [rows] = await connection.execute(
    `SELECT
       lr.id,
       u.employee_id AS employeeCode,
       CONCAT(e.first_name, ' ', e.last_name) AS employeeName,
       lt.id AS leaveTypeId,
       lt.name AS leaveType,
       DATE_FORMAT(lr.start_date, '%Y-%m-%d') AS startDate,
       DATE_FORMAT(lr.end_date, '%Y-%m-%d') AS endDate,
       DATEDIFF(lr.end_date, lr.start_date) + 1 AS days,
       lr.remarks,
       lr.status,
       lr.reviewed_by AS reviewedBy,
       lr.review_comment AS reviewComment,
       DATE_FORMAT(lr.created_at, '%Y-%m-%d %H:%i') AS createdAt
     FROM leave_requests lr
     INNER JOIN employees e ON e.id = lr.employee_id
     INNER JOIN users u ON u.id = e.user_id
     INNER JOIN leave_types lt ON lt.id = lr.leave_type_id
     WHERE lr.id = ?
     LIMIT 1`,
    [requestId],
  )

  return rows[0] || null
}

export async function getLeaveBalances(userId, year = new Date().getFullYear()) {
  const employeeId = await findEmployeeId(userId)
  const [rows] = await db.execute(
    `SELECT
       lt.id AS leaveTypeId,
       lt.name AS leaveType,
       COALESCE(lb.allocated_days, 0) AS allocatedDays,
       COALESCE(lb.used_days, 0) AS usedDays,
       CASE
         WHEN lt.name = 'Unpaid' THEN NULL
         ELSE COALESCE(lb.allocated_days, 0) - COALESCE(lb.used_days, 0)
       END AS remainingDays
     FROM leave_types lt
     LEFT JOIN leave_balances lb
       ON lb.leave_type_id = lt.id
      AND lb.employee_id = ?
      AND lb.year = ?
     ORDER BY FIELD(lt.name, 'Paid', 'Sick', 'Unpaid')`,
    [employeeId, year],
  )

  return rows
}

export async function getLeaveRequestsForEmployee(userId) {
  const employeeId = await findEmployeeId(userId)
  const [rows] = await db.execute(
    `SELECT
       lr.id,
       lt.id AS leaveTypeId,
       lt.name AS leaveType,
       DATE_FORMAT(lr.start_date, '%Y-%m-%d') AS startDate,
       DATE_FORMAT(lr.end_date, '%Y-%m-%d') AS endDate,
       DATEDIFF(lr.end_date, lr.start_date) + 1 AS days,
       lr.remarks,
       lr.status,
       lr.review_comment AS reviewComment,
       DATE_FORMAT(lr.created_at, '%Y-%m-%d %H:%i') AS createdAt
     FROM leave_requests lr
     INNER JOIN leave_types lt ON lt.id = lr.leave_type_id
     WHERE lr.employee_id = ?
     ORDER BY lr.created_at DESC`,
    [employeeId],
  )

  return rows
}

export async function getLeaveRequestsForHr() {
  const [rows] = await db.execute(
    `SELECT
       lr.id,
       u.employee_id AS employeeCode,
       CONCAT(e.first_name, ' ', e.last_name) AS employeeName,
       lt.id AS leaveTypeId,
       lt.name AS leaveType,
       DATE_FORMAT(lr.start_date, '%Y-%m-%d') AS startDate,
       DATE_FORMAT(lr.end_date, '%Y-%m-%d') AS endDate,
       DATEDIFF(lr.end_date, lr.start_date) + 1 AS days,
       lr.remarks,
       lr.status,
       lr.review_comment AS reviewComment,
       DATE_FORMAT(lr.created_at, '%Y-%m-%d %H:%i') AS createdAt
     FROM leave_requests lr
     INNER JOIN employees e ON e.id = lr.employee_id
     INNER JOIN users u ON u.id = e.user_id
     INNER JOIN leave_types lt ON lt.id = lr.leave_type_id
     ORDER BY FIELD(lr.status, 'Pending', 'Approved', 'Rejected'), lr.created_at DESC`,
  )

  return rows
}

export async function createLeaveRequest({ userId, leaveTypeId, startDate, endDate, remarks }) {
  const employeeId = await findEmployeeId(userId)
  const [leaveTypeRows] = await db.execute(
    'SELECT id, name FROM leave_types WHERE id = ? LIMIT 1',
    [leaveTypeId],
  )

  const leaveType = leaveTypeRows[0]
  if (!leaveType) throw new LeaveTypeNotFoundError()

  const days = calculateDays(startDate, endDate)
  if (days <= 0) throw new LeaveValidationError('End date must be on or after start date')

  const [overlapRows] = await db.execute(
    `SELECT id
     FROM leave_requests
     WHERE employee_id = ?
       AND status IN ('Pending', 'Approved')
       AND start_date <= ?
       AND end_date >= ?
     LIMIT 1`,
    [employeeId, endDate, startDate],
  )

  if (overlapRows.length > 0) {
    throw new LeaveRequestConflictError('This leave overlaps an existing pending or approved request')
  }

  if (paidLeaveTypes.has(leaveType.name)) {
    const year = Number(startDate.slice(0, 4))
    const [balanceRows] = await db.execute(
      `SELECT allocated_days, used_days
       FROM leave_balances
       WHERE employee_id = ? AND leave_type_id = ? AND year = ?
       LIMIT 1`,
      [employeeId, leaveType.id, year],
    )

    const balance = balanceRows[0]
    const remaining = balance ? Number(balance.allocated_days) - Number(balance.used_days) : 0
    if (remaining < days) throw new InsufficientLeaveBalanceError()
  }

  const [result] = await db.execute(
    `INSERT INTO leave_requests
      (employee_id, leave_type_id, start_date, end_date, remarks, status)
     VALUES (?, ?, ?, ?, ?, 'Pending')`,
    [employeeId, leaveType.id, startDate, endDate, remarks || null],
  )

  return findLeaveRequestById(result.insertId)
}

export async function approveLeaveRequest({ requestId, reviewerUserId }) {
  const connection = await db.getConnection()

  try {
    await connection.beginTransaction()

    const [requestRows] = await connection.execute(
      `SELECT
         lr.id,
         lr.employee_id AS employeeId,
         lr.leave_type_id AS leaveTypeId,
         lr.start_date AS startDate,
         lr.end_date AS endDate,
         lr.status,
         lt.name AS leaveType
       FROM leave_requests lr
       INNER JOIN leave_types lt ON lt.id = lr.leave_type_id
       WHERE lr.id = ?
       LIMIT 1
       FOR UPDATE`,
      [requestId],
    )

    const request = requestRows[0]
    if (!request) throw new LeaveRequestNotFoundError()
    if (request.status !== 'Pending') {
      throw new LeaveRequestConflictError('Only pending leave requests can be approved')
    }

    const startDate = request.startDate instanceof Date
      ? request.startDate.toISOString().slice(0, 10)
      : String(request.startDate).slice(0, 10)
    const endDate = request.endDate instanceof Date
      ? request.endDate.toISOString().slice(0, 10)
      : String(request.endDate).slice(0, 10)
    const days = calculateDays(startDate, endDate)

    if (paidLeaveTypes.has(request.leaveType)) {
      const [balanceRows] = await connection.execute(
        `SELECT id, allocated_days, used_days
         FROM leave_balances
         WHERE employee_id = ? AND leave_type_id = ? AND year = ?
         LIMIT 1
         FOR UPDATE`,
        [request.employeeId, request.leaveTypeId, Number(startDate.slice(0, 4))],
      )

      const balance = balanceRows[0]
      const remaining = balance ? Number(balance.allocated_days) - Number(balance.used_days) : 0
      if (!balance || remaining < days) throw new InsufficientLeaveBalanceError()

      await connection.execute(
        'UPDATE leave_balances SET used_days = used_days + ? WHERE id = ?',
        [days, balance.id],
      )
    }

    await connection.execute(
      `UPDATE leave_requests
       SET status = 'Approved', reviewed_by = ?, review_comment = NULL
       WHERE id = ?`,
      [reviewerUserId, requestId],
    )

    await connection.commit()
    return findLeaveRequestById(requestId)
  } catch (error) {
    await connection.rollback().catch(() => {})
    throw error
  } finally {
    connection.release()
  }
}

export async function rejectLeaveRequest({ requestId, reviewerUserId, reviewComment }) {
  const [requestRows] = await db.execute(
    'SELECT id, status FROM leave_requests WHERE id = ? LIMIT 1',
    [requestId],
  )

  const request = requestRows[0]
  if (!request) throw new LeaveRequestNotFoundError()
  if (request.status !== 'Pending') {
    throw new LeaveRequestConflictError('Only pending leave requests can be rejected')
  }

  await db.execute(
    `UPDATE leave_requests
     SET status = 'Rejected', reviewed_by = ?, review_comment = ?
     WHERE id = ?`,
    [reviewerUserId, reviewComment || null, requestId],
  )

  return findLeaveRequestById(requestId)
}
