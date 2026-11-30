import { Router } from 'express';
import { controllers } from './container.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';

const { contractController } = controllers;
const router = Router();

router.get('/me', requireAuth, contractController.handle('listMyContracts'));
router.get('/', requireAuth, requireRole('admin', 'support_agent', 'field_tech'), contractController.handle('listContracts'));
router.get('/:id', requireAuth, contractController.handle('getContractById'));
router.post('/', requireAuth, requireRole('admin', 'support_agent'), contractController.handle('createContract'));

export default router;
