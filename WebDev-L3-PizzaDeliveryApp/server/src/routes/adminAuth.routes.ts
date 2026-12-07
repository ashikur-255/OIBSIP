import { Router } from 'express';
import { adminAuthController } from '../controllers';
import { authenticate, requireRole, validateBody } from '../middleware';
import { googleLoginSchema, loginSchema } from '../validators';

const router = Router();

router.post('/login', validateBody(loginSchema), adminAuthController.login);
router.post('/google', validateBody(googleLoginSchema), adminAuthController.googleLogin);
router.get('/me', authenticate, requireRole('admin'), adminAuthController.getProfile);

export default router;
