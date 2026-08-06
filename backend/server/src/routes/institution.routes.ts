import { Router } from 'express';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware';
import {
  getInstitutionAnalyticsController,
  getInstitutionCounselorsController,
  getInstitutionComplaintsController,
  resolveComplaintController,
  getCampusHotspotsController,
} from '../controllers/institution.controller';

const router = Router();

router.use(authenticateJWT);
router.use(authorizeRoles('INSTITUTION'));

router.get('/analytics', getInstitutionAnalyticsController);
router.get('/counselors', getInstitutionCounselorsController);
router.get('/complaints', getInstitutionComplaintsController);
router.patch('/complaints/:id/resolve', resolveComplaintController);
router.get('/hotspots', getCampusHotspotsController);

export default router;
