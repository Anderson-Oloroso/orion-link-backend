import { Router } from 'express';
import { controllers } from './container.js';
import { OperationsValidator } from '../validators/orion.validators.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';

const { opsController } = controllers;
const router = Router();

router.get('/', requireAuth, opsController.handle('listTickets'));
router.get('/:id', requireAuth, opsController.handle('getTicketById'));
router.post('/', requireAuth, OperationsValidator.createTicket(), opsController.handle('createTicket'));
router.put('/:id/status', requireAuth, requireRole('admin', 'support_agent', 'field_tech'), opsController.handle('updateTicketStatus'));
router.post('/:id/comments', requireAuth, OperationsValidator.addComment(), opsController.handle('addTicketComment'));

export default router;
