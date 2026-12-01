import rateLimit from 'express-rate-limit';
import { EnvConfig } from '../config/env.config.js';
import { apiPrefix } from '../config/version.config.js';
import { AppError } from '../utils/app-error.js';

export class RateLimitMiddleware {
    static formatWaitWindow(windowMs) {
        const numericMs = Number(windowMs);
        const ms = Number.isFinite(numericMs) ? Math.max(1000, numericMs) : 60000;
        if (ms < 60000) {
            const seconds = Math.max(1, Math.ceil(ms / 1000));
            return `${seconds} ${seconds === 1 ? 'segundo' : 'segundos'}`;
        }
        const minutes = Math.ceil(ms / 60000);
        return `${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
    }

    static globalLimiter() {
        const { windowMs, maxRequests } = EnvConfig.rateLimit;
        const waitLabel = RateLimitMiddleware.formatWaitWindow(windowMs);
        return rateLimit({
            windowMs,
            limit: maxRequests,
            standardHeaders: true,
            legacyHeaders: false,
            skip: (req) => req.path === '/health' || req.path === `${apiPrefix}/health`,
            handler: (_req, _res, next) => {
                next(
                    new AppError(
                        `Ha excedido el límite de peticiones permitidas. Intente nuevamente en ${waitLabel}.`,
                        429,
                        { errorCode: 'RATE_LIMIT_EXCEEDED' }
                    )
                );
            }
        });
    }

    static authLimiter() {
        const { windowMs, authMaxRequests } = EnvConfig.rateLimit;
        const waitLabel = RateLimitMiddleware.formatWaitWindow(windowMs);
        return rateLimit({
            windowMs,
            limit: authMaxRequests,
            standardHeaders: true,
            legacyHeaders: false,
            handler: (_req, _res, next) => {
                next(
                    new AppError(
                        `Demasiados intentos de autenticación desde esta IP. Espere ${waitLabel}.`,
                        429,
                        { errorCode: 'AUTH_RATE_LIMIT_EXCEEDED' }
                    )
                );
            }
        });
    }
}
