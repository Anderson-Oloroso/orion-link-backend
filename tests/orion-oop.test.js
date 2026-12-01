import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import express from 'express';
import {
    AppError,
    ValidationError,
    UnauthorizedError,
    ForbiddenError,
    NotFoundError,
    ConflictError,
    DatabaseError
} from '../src/utils/app-error.js';
import { OpticalTelemetryClassifier } from '../src/utils/optical-classifier.js';
import { BaseDTO } from '../src/core/base.dto.js';
import { UserDTO } from '../src/dtos/user.dto.js';
import { OnuDTO, NapBoxDTO } from '../src/dtos/topology.dto.js';
import { EnvConfig } from '../src/config/env.config.js';
import { App } from '../src/app.js';
import { RateLimitMiddleware } from '../src/middlewares/rate-limit.middleware.js';
import { errorHandler } from '../src/middlewares/error.middleware.js';

test('OOP Polymorphic AppError hierarchy inherits from Error and serializes cleanly', () => {
    const baseErr = new AppError('Fallo interno', 500);
    assert.ok(baseErr instanceof Error);
    assert.ok(baseErr instanceof AppError);
    assert.equal(baseErr.statusCode, 500);
    assert.equal(baseErr.status, 'Error');

    const validationErr = new ValidationError('DPI inválido', [{ field: 'dpi', message: '13 dígitos requeridos' }]);
    assert.ok(validationErr instanceof AppError);
    assert.equal(validationErr.statusCode, 400);
    assert.equal(validationErr.status, 'Fail');
    assert.equal(validationErr.toJSON().errors.length, 1);

    const notFoundErr = new NotFoundError('Caja NAP', 'NAP-Z10-R01');
    assert.ok(notFoundErr instanceof AppError);
    assert.equal(notFoundErr.statusCode, 404);
    assert.equal(notFoundErr.toJSON().resource, 'Caja NAP');

    const dbErr = DatabaseError.fromMySQLError({
        sqlState: '45000',
        sqlMessage: 'La Caja NAP seleccionada ya tiene todos sus puertos ópticos ocupados.'
    });
    assert.ok(dbErr instanceof AppError);
    assert.equal(dbErr.statusCode, 400);
    assert.equal(dbErr.toJSON().sqlState, '45000');

    const dupErr = DatabaseError.fromMySQLError({ code: 'ER_DUP_ENTRY' });
    assert.ok(dupErr instanceof ConflictError);
    assert.equal(dupErr.statusCode, 409);

    const authErr = new UnauthorizedError();
    const forbiddenErr = new ForbiddenError();
    assert.equal(authErr.statusCode, 401);
    assert.equal(forbiddenErr.statusCode, 403);
});

test('OpticalTelemetryClassifier deterministically evaluates GPON dBm thresholds', () => {
    const optimal = OpticalTelemetryClassifier.evaluateRxPower(-18.4);
    assert.equal(optimal.onuStatus, 'online');
    assert.equal(optimal.opticalHealth, 'optimal');

    const warning = OpticalTelemetryClassifier.evaluateRxPower(-26.8);
    assert.equal(warning.onuStatus, 'high_attenuation');
    assert.equal(warning.opticalHealth, 'warning');

    const criticalLos = OpticalTelemetryClassifier.evaluateRxPower(-40.0);
    assert.equal(criticalLos.onuStatus, 'los');
    assert.equal(criticalLos.opticalHealth, 'critical');
    assert.equal(criticalLos.packetLossPct, 100);
});

test('Polymorphic DTOs inherit from BaseDTO, sanitize credentials and compute derived fields', () => {
    const userDto = UserDTO.from({
        id_user: 1,
        dpi: '3011458920101',
        first_name: 'Henrik Anderson',
        last_name: 'Oloroso García',
        phone: '55102030',
        email: 'admin@orionlink.gt',
        password_hash: '$2b$10$secret_hash_never_exposed',
        role: 'admin',
        is_active: 1,
        created_at: '2026-11-25T08:00:00Z'
    });

    assert.equal(userDto.id, 1);
    assert.equal(userDto.fullName, 'Henrik Anderson Oloroso García');
    assert.equal(userDto.password_hash, undefined);
    assert.equal(userDto.isActive, true);

    const napDto = NapBoxDTO.from({
        id_nap_box: 1,
        id_olt: 1,
        pon_port_number: 1,
        nap_code: 'NAP-Z10-R01',
        zone_sector: 'Zona 10',
        address_reference: 'Poste #1042',
        latitude: 14.60112,
        longitude: -90.51489,
        splitter_ratio: '1:8',
        total_ports: 8,
        occupied_ports: 3,
        status: 'operational'
    });
    assert.equal(napDto.availablePorts, 5);

    const onuDto = OnuDTO.from({
        id_onu: 3,
        id_nap_box: 1,
        nap_port_number: 3,
        serial_number: 'HWTC8A91B003',
        mac_address: 'C8:3A:35:91:B0:03',
        model: 'Huawei OptiXstar',
        rx_power_dbm: -26.8,
        tx_power_dbm: 1.95,
        optical_status: 'high_attenuation',
        last_telemetry_at: '2026-11-25T08:00:00Z'
    });
    assert.ok(onuDto instanceof Object);
    assert.equal(onuDto.opticalHealth, 'warning');
});

function restoreEnvVar(key, previousValue) {
    if (previousValue === undefined) {
        delete process.env[key];
    } else {
        process.env[key] = previousValue;
    }
}

async function startEphemeralServer(expressApp) {
    const server = http.createServer(expressApp);
    await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(0, '127.0.0.1', resolve);
    });
    const { port } = server.address();
    return {
        baseUrl: `http://127.0.0.1:${port}`,
        close: async () => {
            await new Promise((resolve) => {
                server.close(resolve);
                server.closeAllConnections?.();
            });
        }
    };
}

test('EnvConfig.trustProxy and RateLimitMiddleware.formatWaitWindow parse values deterministically', () => {
    const prevTrustProxy = process.env.TRUST_PROXY_HOPS;
    try {
        delete process.env.TRUST_PROXY_HOPS;
        assert.equal(EnvConfig.trustProxy, 1);

        process.env.TRUST_PROXY_HOPS = 'false';
        assert.equal(EnvConfig.trustProxy, false);

        process.env.TRUST_PROXY_HOPS = '0';
        assert.equal(EnvConfig.trustProxy, false);

        process.env.TRUST_PROXY_HOPS = 'true';
        assert.equal(EnvConfig.trustProxy, true);

        process.env.TRUST_PROXY_HOPS = '2';
        assert.equal(EnvConfig.trustProxy, 2);
    } finally {
        restoreEnvVar('TRUST_PROXY_HOPS', prevTrustProxy);
    }

    assert.equal(RateLimitMiddleware.formatWaitWindow(5000), '5 segundos');
    assert.equal(RateLimitMiddleware.formatWaitWindow(1000), '1 segundo');
    assert.equal(RateLimitMiddleware.formatWaitWindow(60000), '1 minuto');
    assert.equal(RateLimitMiddleware.formatWaitWindow(61000), '2 minutos');
    assert.equal(RateLimitMiddleware.formatWaitWindow(900000), '15 minutos');
});

test('App configures trust proxy, exposes rate-limit CORS headers on 429, isolates X-Forwarded-For and exempts /api/v1/health', async () => {
    const prevTrustProxy = process.env.TRUST_PROXY_HOPS;
    const prevWindowMs = process.env.RATE_LIMIT_WINDOW_MS;
    const prevMaxRequests = process.env.RATE_LIMIT_MAX_REQUESTS;
    const originalConsoleError = console.error;
    const capturedConsoleErrors = [];

    process.env.TRUST_PROXY_HOPS = '1';
    process.env.RATE_LIMIT_WINDOW_MS = '5000';
    process.env.RATE_LIMIT_MAX_REQUESTS = '2';
    console.error = (...args) => {
        capturedConsoleErrors.push(args.map(String).join(' '));
    };

    let serverHandle = null;
    try {
        const appInstance = new App().instance;
        assert.equal(appInstance.get('trust proxy'), 1);

        serverHandle = await startEphemeralServer(appInstance);
        const { baseUrl } = serverHandle;
        const corsOrigin = 'http://localhost:5173';

        // 1. Saturate client A (203.0.113.10) up to 429
        const res1 = await fetch(`${baseUrl}/api-docs.json`, {
            headers: { Origin: corsOrigin, 'X-Forwarded-For': '203.0.113.10' }
        });
        assert.equal(res1.status, 200);
        assert.equal(res1.headers.get('ratelimit-remaining'), '1');
        await res1.text();

        const res2 = await fetch(`${baseUrl}/api-docs.json`, {
            headers: { Origin: corsOrigin, 'X-Forwarded-For': '203.0.113.10' }
        });
        assert.equal(res2.status, 200);
        assert.equal(res2.headers.get('ratelimit-remaining'), '0');
        await res2.text();

        const res3 = await fetch(`${baseUrl}/api-docs.json`, {
            headers: { Origin: corsOrigin, 'X-Forwarded-For': '203.0.113.10' }
        });
        assert.equal(res3.status, 429);
        assert.equal(res3.headers.get('access-control-allow-origin'), corsOrigin);

        const exposedHeaders = (res3.headers.get('access-control-expose-headers') || '')
            .split(',')
            .map((h) => h.trim().toLowerCase())
            .filter(Boolean);
        assert.ok(exposedHeaders.includes('retry-after'));
        assert.ok(exposedHeaders.includes('ratelimit-remaining'));
        assert.ok(exposedHeaders.includes('ratelimit-limit'));
        assert.ok(exposedHeaders.includes('ratelimit-reset'));
        assert.ok(res3.headers.get('retry-after'));
        assert.equal(res3.headers.get('ratelimit-remaining'), '0');

        const body429 = await res3.json();
        assert.equal(body429.errorCode, 'RATE_LIMIT_EXCEEDED');
        assert.match(body429.message, /5 segundos/);

        // 2. Client B (203.0.113.20) remains isolated by X-Forwarded-For
        const clientBRes = await fetch(`${baseUrl}/api-docs.json`, {
            headers: { Origin: corsOrigin, 'X-Forwarded-For': '203.0.113.20' }
        });
        assert.equal(clientBRes.status, 200);
        assert.equal(clientBRes.headers.get('ratelimit-remaining'), '1');
        await clientBRes.text();

        // 3. /api/v1/health stays exempt even when client A is saturated
        for (let i = 0; i < 5; i++) {
            const healthRes = await fetch(`${baseUrl}/api/v1/health`, {
                headers: { Origin: corsOrigin, 'X-Forwarded-For': '203.0.113.10' }
            });
            assert.equal(healthRes.status, 200);
            const healthPayload = await healthRes.json();
            assert.equal(healthPayload.status, 'ok');
        }

        // 4. /api/v1/health probes do not consume quota for a fresh IP (203.0.113.30)
        for (let i = 0; i < 4; i++) {
            const probeRes = await fetch(`${baseUrl}/api/v1/health`, {
                headers: { 'X-Forwarded-For': '203.0.113.30' }
            });
            assert.equal(probeRes.status, 200);
            await probeRes.text();
        }
        const postHealthRes = await fetch(`${baseUrl}/api-docs.json`, {
            headers: { 'X-Forwarded-For': '203.0.113.30' }
        });
        assert.equal(postHealthRes.status, 200);
        assert.equal(postHealthRes.headers.get('ratelimit-remaining'), '1');
        await postHealthRes.text();

        // 5. No ERR_ERL_UNEXPECTED_X_FORWARDED_FOR or permissive trust proxy errors emitted
        const hasErlTrustProxyError = capturedConsoleErrors.some(
            (entry) =>
                entry.includes('ERR_ERL_UNEXPECTED_X_FORWARDED_FOR') ||
                entry.includes('ERR_ERL_PERMISSIVE_TRUST_PROXY')
        );
        assert.equal(hasErlTrustProxyError, false);
    } finally {
        if (serverHandle) {
            await serverHandle.close();
        }
        console.error = originalConsoleError;
        restoreEnvVar('TRUST_PROXY_HOPS', prevTrustProxy);
        restoreEnvVar('RATE_LIMIT_WINDOW_MS', prevWindowMs);
        restoreEnvVar('RATE_LIMIT_MAX_REQUESTS', prevMaxRequests);
    }
});

test('RateLimitMiddleware.authLimiter dynamically formats wait window in 429 message', async () => {
    const prevWindowMs = process.env.RATE_LIMIT_WINDOW_MS;
    const prevAuthMax = process.env.AUTH_RATE_LIMIT_MAX_REQUESTS;
    process.env.RATE_LIMIT_WINDOW_MS = '5000';
    process.env.AUTH_RATE_LIMIT_MAX_REQUESTS = '1';

    let serverHandle = null;
    try {
        const authTestApp = express();
        authTestApp.set('trust proxy', 1);
        authTestApp.post('/auth-probe', RateLimitMiddleware.authLimiter(), (_req, res) => {
            res.status(200).json({ ok: true });
        });
        authTestApp.use(errorHandler);

        serverHandle = await startEphemeralServer(authTestApp);
        const res1 = await fetch(`${serverHandle.baseUrl}/auth-probe`, { method: 'POST' });
        assert.equal(res1.status, 200);
        await res1.text();

        const res2 = await fetch(`${serverHandle.baseUrl}/auth-probe`, { method: 'POST' });
        assert.equal(res2.status, 429);
        const payload = await res2.json();
        assert.equal(payload.errorCode, 'AUTH_RATE_LIMIT_EXCEEDED');
        assert.match(payload.message, /Espere 5 segundos\./);
        assert.equal(payload.message.includes('15 minutos'), false);
    } finally {
        if (serverHandle) {
            await serverHandle.close();
        }
        restoreEnvVar('RATE_LIMIT_WINDOW_MS', prevWindowMs);
        restoreEnvVar('AUTH_RATE_LIMIT_MAX_REQUESTS', prevAuthMax);
    }
});
