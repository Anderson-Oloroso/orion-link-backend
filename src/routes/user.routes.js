import { Router } from 'express';
import { controllers } from './container.js';
import { AuthValidator } from '../validators/orion.validators.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';

const { authController, userController } = controllers;
const router = Router();

router.get('/me', requireAuth, authController.handle('me'));
router.get('/', requireAuth, requireRole('admin', 'support_agent'), userController.handle('list'));
router.post('/', requireAuth, requireRole('admin'), AuthValidator.register(), userController.handle('create'));
router.put('/:id', requireAuth, requireRole('admin'), userController.handle('update'));
router.delete('/:id', requireAuth, requireRole('admin'), userController.handle('deactivate'));

export default router;
