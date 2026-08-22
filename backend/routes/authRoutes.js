import { Router } from 'express'
import {
  employeeTest,
  getMe,
  hrTest,
  login,
  signup,
  verifyEmail,
} from '../controllers/authController.js'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'

const router = Router()

router.post('/signup', signup)
router.post('/verify-email', verifyEmail)
router.post('/login', login)
router.get('/me', authMiddleware, getMe)
router.get('/employee-test', authMiddleware, roleMiddleware('Employee'), employeeTest)
router.get('/hr-test', authMiddleware, roleMiddleware('HR'), hrTest)

export default router
