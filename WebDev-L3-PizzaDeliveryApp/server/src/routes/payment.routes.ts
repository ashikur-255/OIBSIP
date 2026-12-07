import { Router } from 'express';
import { paymentController } from '../controllers';
import { authenticate, requireRole, validateBody } from '../middleware';
import { createPaymentSchema, verifyPaymentSchema } from '../validators';

const router = Router();

router.use(authenticate, requireRole('user'));

router.post('/create-order', validateBody(createPaymentSchema), paymentController.createOrder);
router.post('/verify', validateBody(verifyPaymentSchema), paymentController.verify);
router.get('/my-payments', paymentController.getMyPayments);

export default router;
