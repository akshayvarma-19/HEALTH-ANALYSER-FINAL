import { Router } from 'express';
import { authenticateJWT, authorizeRoles } from '../middlewares/auth.middleware';
import { chatController, getChatHistoryController } from '../controllers/chat.controller';

const router = Router();

router.use(authenticateJWT);
router.use(authorizeRoles('STUDENT'));

router.post('/', chatController);
router.get('/history', getChatHistoryController);

export default router;
