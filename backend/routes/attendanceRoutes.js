import { Router } from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'
import {
  checkInAttendance,
  checkOutAttendance,
  getAttendanceHistory,
  getHrAttendance,
  getTodayAttendance,
} from '../controllers/attendanceController.js'

const router = Router()

router.use(authMiddleware)
router.post('/check-in', roleMiddleware('Employee'), checkInAttendance)
router.post('/check-out', roleMiddleware('Employee'), checkOutAttendance)
router.get('/today', getTodayAttendance)
router.get('/history', roleMiddleware('Employee'), getAttendanceHistory)
router.get('/', roleMiddleware('HR'), getHrAttendance)

export default router
