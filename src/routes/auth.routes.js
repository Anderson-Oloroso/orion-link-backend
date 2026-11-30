import { Router } from 'express';
import { controllers } from './container.js';
import { AuthValidator } from '../validators/orion.validators.js';
import { requireAuth } from '../middlewares/auth.middleware.js';
import { RateLimitMiddleware } from '../middlewares/rate-limit.middleware.js';

const { authController, userController } = controllers;
const router = Router();

router.get('/roles-directory', userController.handle('listPublicRolesDirectory'));
router.post('/register', RateLimitMiddleware.authLimiter(), AuthValidator.register(), authController.handle('register'));
router.post('/login', RateLimitMiddleware.authLimiter(), AuthValidator.login(), authController.handle('login'));
router.post('/logout', authController.handle('logout'));
router.get('/me', requireAuth, authController.handle('me'));

export default router;
