import { Router } from 'express';
import { controllers } from './container.js';
import { OperationsValidator } from '../validators/orion.validators.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';

const { opsController } = controllers;
const router = Router();

router.get('/', requireAuth, requireRole('admin', 'support_agent', 'field_tech'), opsController.handle('listDispatches'));
router.post('/', requireAuth, requireRole('admin', 'support_agent'), OperationsValidator.createDispatch(), opsController.handle('createDispatch'));
router.put('/:id/state', requireAuth, requireRole('admin', 'support_agent', 'field_tech'), opsController.handle('updateDispatchState'));
router.put('/:id/complete', requireAuth, requireRole('admin', 'field_tech'), OperationsValidator.completeDispatch(), opsController.handle('completeDispatch'));

export default router;
