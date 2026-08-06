import { Router } from 'express';
import {
  loginController,
  registerStudentController,
  registerCounselorController,
  registerInstitutionController,
  refreshTokenController,
  logoutController,
} from '../controllers/auth.controller';

const router = Router();

// Login & Refresh & Logout
router.post('/login', loginController);
router.post('/refresh-token', refreshTokenController);
router.post('/logout', logoutController);

// Registration Endpoints
router.post('/student/register', registerStudentController);
router.post('/counselor/register', registerCounselorController);
router.post('/institution/register', registerInstitutionController);

export default router;
