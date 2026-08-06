import { Router } from 'express';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware';
import {
  submitAssessmentController,
  getAssessmentHistoryController,
  bookAppointmentController,
  getStudentAppointmentsController,
  addDailyLogController,
  getDailyLogsController,
  getCounselorAvailabilityController,
  getStudentCounselorsController,
} from '../controllers/student.controller';

const router = Router();

router.use(authenticateJWT);
router.use(authorizeRoles('STUDENT'));

router.post('/assessment', submitAssessmentController);
router.get('/assessments', getAssessmentHistoryController);
router.get('/counselors/availability', getCounselorAvailabilityController);
router.post('/appointments', bookAppointmentController);
router.get('/appointments', getStudentAppointmentsController);
router.post('/daily-log', addDailyLogController);
router.get('/daily-logs', getDailyLogsController);
router.get('/counselors', getStudentCounselorsController);

export default router;
