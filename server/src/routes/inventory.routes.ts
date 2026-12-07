import { Router } from 'express';
import { inventoryController } from '../controllers';
import { authenticate, requireRole, validateBody } from '../middleware';
import { createInventorySchema, updateInventorySchema } from '../validators';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/', inventoryController.getAll);
router.post('/', validateBody(createInventorySchema), inventoryController.createItem);
router.patch('/:id', validateBody(updateInventorySchema), inventoryController.updateItem);

export default router;
