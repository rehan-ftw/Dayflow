import { Router } from 'express'
import { authMiddleware } from '../middleware/authMiddleware.js'
import { roleMiddleware } from '../middleware/roleMiddleware.js'
import {
  approveRequest,
  createRequest,
  getBalances,
  getRequests,
  rejectRequest,
} from '../controllers/leaveController.js'

const router = Router()

router.use(authMiddleware)
router.get('/balance', roleMiddleware('Employee'), getBalances)
router.get('/requests', getRequests)
router.post('/requests', roleMiddleware('Employee'), createRequest)
router.post('/requests/:id/approve', roleMiddleware('HR'), approveRequest)
router.post('/requests/:id/reject', roleMiddleware('HR'), rejectRequest)

export default router
