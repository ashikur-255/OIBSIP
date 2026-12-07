import { Router } from 'express';
import { authController } from '../controllers';
import { authenticate, requireRole, validateBody } from '../middleware';
import {
  forgotPasswordSchema,
  googleLoginSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validators';

const router = Router();

router.post('/register', validateBody(registerSchema), authController.register);
router.post('/login', validateBody(loginSchema), authController.login);
router.post('/google', validateBody(googleLoginSchema), authController.googleLogin);
router.get('/verify-email/:token', authController.verifyEmail);
router.post('/forgot-password', validateBody(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password', validateBody(resetPasswordSchema), authController.resetPassword);

router.get('/me', authenticate, requireRole('user'), authController.getProfile);
router.patch('/profile', authenticate, requireRole('user'), authController.updateProfile);

export default router;
