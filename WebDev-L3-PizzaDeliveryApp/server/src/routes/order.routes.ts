import { Router } from 'express';
import { orderController } from '../controllers';
import { authenticate, requireRole, validateBody } from '../middleware';
import { createOrderSchema, updateOrderStatusSchema } from '../validators';

const router = Router();

router.use(authenticate);

router.post('/', requireRole('user'), validateBody(createOrderSchema), orderController.create);
router.get('/my-orders', requireRole('user'), orderController.getMyOrders);

router.get('/', requireRole('admin'), orderController.getAll);
router.get('/:id', requireRole('user', 'admin'), orderController.getById);
router.post('/:id/cancel', requireRole('user', 'admin'), orderController.cancel);
router.patch(
  '/:id/status',
  requireRole('admin'),
  validateBody(updateOrderStatusSchema),
  orderController.updateStatus
);

export default router;
