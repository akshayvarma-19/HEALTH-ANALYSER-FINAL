import { Router } from 'express';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware';
import {
  getCounselorAppointmentsController,
  updateAppointmentStatusController,
  getAssignedStudentsCasesController,
  submitCounselorComplaintController,
  getCounselorComplaintsController,
  getCounselorProfileController,
  updateCounselorProfileController,
} from '../controllers/counselor.controller';

const router = Router();

router.use(authenticateJWT);
router.use(authorizeRoles('COUNSELOR'));

router.get('/profile', getCounselorProfileController);
router.patch('/profile', updateCounselorProfileController);

router.get('/appointments', getCounselorAppointmentsController);
router.patch('/appointments/:id/status', updateAppointmentStatusController);
router.get('/cases', getAssignedStudentsCasesController);
router.post('/complaints', submitCounselorComplaintController);
router.get('/complaints', getCounselorComplaintsController);

export default router;
