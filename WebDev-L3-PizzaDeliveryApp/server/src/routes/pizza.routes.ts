import { Router } from 'express';
import { pizzaController } from '../controllers';
import { authenticate, requireRole, validateBody } from '../middleware';
import { pizzaFormSchema, pizzaUpdateSchema } from '../validators';

const router = Router();

router.get('/', pizzaController.getAll);
router.get('/ingredients', pizzaController.getIngredients);
router.get('/:id', pizzaController.getById);

router.post(
  '/',
  authenticate,
  requireRole('admin'),
  validateBody(pizzaFormSchema),
  pizzaController.create
);
router.patch(
  '/:id',
  authenticate,
  requireRole('admin'),
  validateBody(pizzaUpdateSchema),
  pizzaController.update
);
router.delete('/:id', authenticate, requireRole('admin'), pizzaController.remove);

export default router;
