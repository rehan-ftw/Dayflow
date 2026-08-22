import {
  InsufficientLeaveBalanceError,
  LeaveEmployeeNotFoundError,
  LeaveRequestConflictError,
  LeaveRequestNotFoundError,
  LeaveTypeNotFoundError,
  LeaveValidationError,
  approveLeaveRequest,
  createLeaveRequest,
  getLeaveBalances,
  getLeaveRequestsForEmployee,
  getLeaveRequestsForHr,
  rejectLeaveRequest,
} from '../services/leaveService.js'

const datePattern = /^\d{4}-\d{2}-\d{2}$/

function isValidDate(value) {
  if (typeof value !== 'string' || !datePattern.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function handleLeaveError(error, response) {
  if (error instanceof LeaveEmployeeNotFoundError || error instanceof LeaveRequestNotFoundError) {
    return response.status(404).json({ message: error.message })
  }

  if (error instanceof LeaveTypeNotFoundError || error instanceof LeaveValidationError) {
    return response.status(400).json({ message: error.message })
  }

  if (error instanceof InsufficientLeaveBalanceError || error instanceof LeaveRequestConflictError) {
    return response.status(409).json({ message: error.message })
  }

  console.error('Leave operation failed')
  return response.status(500).json({ message: 'Unable to complete leave operation' })
}

export async function getBalances(request, response) {
  try {
    const balances = await getLeaveBalances(request.user.userId)
    return response.json({ balances })
  } catch (error) {
    return handleLeaveError(error, response)
  }
}

export async function getRequests(request, response) {
  try {
    const requests = request.user.role === 'HR'
      ? await getLeaveRequestsForHr()
      : await getLeaveRequestsForEmployee(request.user.userId)
    return response.json({ requests })
  } catch (error) {
    return handleLeaveError(error, response)
  }
}

export async function createRequest(request, response) {
  const { leaveTypeId, startDate, endDate, remarks } = request.body || {}
  const numericLeaveTypeId = Number(leaveTypeId)

  if (!Number.isInteger(numericLeaveTypeId) || numericLeaveTypeId < 1) {
    return response.status(400).json({ message: 'A valid leave type is required' })
  }

  if (!isValidDate(startDate) || !isValidDate(endDate)) {
    return response.status(400).json({ message: 'Start date and end date must be valid YYYY-MM-DD values' })
  }

  if (endDate < startDate) {
    return response.status(400).json({ message: 'End date must be on or after start date' })
  }

  if (remarks !== undefined && remarks !== null && typeof remarks !== 'string') {
    return response.status(400).json({ message: 'Remarks must be text' })
  }

  try {
    const leaveRequest = await createLeaveRequest({
      userId: request.user.userId,
      leaveTypeId: numericLeaveTypeId,
      startDate,
      endDate,
      remarks: typeof remarks === 'string' ? remarks.trim() : '',
    })
    return response.status(201).json({ request: leaveRequest })
  } catch (error) {
    return handleLeaveError(error, response)
  }
}

export async function approveRequest(request, response) {
  const requestId = Number(request.params.id)
  if (!Number.isInteger(requestId) || requestId < 1) {
    return response.status(400).json({ message: 'A valid leave request ID is required' })
  }

  try {
    const leaveRequest = await approveLeaveRequest({
      requestId,
      reviewerUserId: request.user.userId,
    })
    return response.json({ request: leaveRequest })
  } catch (error) {
    return handleLeaveError(error, response)
  }
}

export async function rejectRequest(request, response) {
  const requestId = Number(request.params.id)
  const reviewComment = request.body?.reviewComment

  if (!Number.isInteger(requestId) || requestId < 1) {
    return response.status(400).json({ message: 'A valid leave request ID is required' })
  }

  if (reviewComment !== undefined && reviewComment !== null && typeof reviewComment !== 'string') {
    return response.status(400).json({ message: 'Review comment must be text' })
  }

  try {
    const leaveRequest = await rejectLeaveRequest({
      requestId,
      reviewerUserId: request.user.userId,
      reviewComment: typeof reviewComment === 'string' ? reviewComment.trim() : '',
    })
    return response.json({ request: leaveRequest })
  } catch (error) {
    return handleLeaveError(error, response)
  }
}
