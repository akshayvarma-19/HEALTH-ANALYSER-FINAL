import { Router } from 'express';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware';
import { chatController, getChatHistoryController, generateLiveKitTokenController } from '../controllers/chat.controller';

const router = Router();

router.use(authenticateJWT);

// LiveKit token route accessible to both Student and Counselor
router.get('/livekit-token', authorizeRoles('STUDENT', 'COUNSELOR'), generateLiveKitTokenController);

router.post('/', authorizeRoles('STUDENT'), chatController);
router.get('/history', authorizeRoles('STUDENT'), getChatHistoryController);

export default router;
