"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateEnv = void 0;
const allowedNodeEnvs = ['development', 'test', 'production'];
const requireString = (env, key) => {
    const value = env[key];
    if (!value || value.trim().length === 0) {
        throw new Error(`Environment variable ${key} is required`);
    }
    return value;
};
const requireNumber = (env, key, options) => {
    const value = requireString(env, key);
    const parsed = Number.parseInt(value, 10);
    if (Number.isNaN(parsed)) {
        throw new Error(`Environment variable ${key} must be a valid integer`);
    }
    if (parsed < options.min || parsed > options.max) {
        throw new Error(`Environment variable ${key} must be between ${options.min} and ${options.max}`);
    }
    return parsed;
};
const requireBooleanString = (env, key) => {
    const value = requireString(env, key).toLowerCase();
    if (value !== 'true' && value !== 'false') {
        throw new Error(`Environment variable ${key} must be either true or false`);
    }
    return value;
};
const requireNodeEnv = (env) => {
    const value = requireString(env, 'NODE_ENV');
    if (!allowedNodeEnvs.includes(value)) {
        throw new Error(`Environment variable NODE_ENV must be one of: ${allowedNodeEnvs.join(', ')}`);
    }
    return value;
};
const validateEnv = (env) => {
    requireNodeEnv(env);
    requireString(env, 'APP_NAME');
    requireString(env, 'APP_VERSION');
    requireString(env, 'APP_PREFIX');
    requireNumber(env, 'PORT', { min: 1, max: 65535 });
    requireString(env, 'DB_HOST');
    requireNumber(env, 'DB_PORT', { min: 1, max: 65535 });
    requireString(env, 'DB_USERNAME');
    requireString(env, 'DB_PASSWORD');
    requireString(env, 'DB_NAME');
    requireString(env, 'JWT_ACCESS_SECRET');
    requireString(env, 'JWT_REFRESH_SECRET');
    requireString(env, 'JWT_ACCESS_EXPIRES_IN');
    requireString(env, 'JWT_REFRESH_EXPIRES_IN');
    requireString(env, 'REDIS_HOST');
    requireNumber(env, 'REDIS_PORT', { min: 1, max: 65535 });
    requireBooleanString(env, 'SWAGGER_ENABLED');
    return env;
};
exports.validateEnv = validateEnv;
//# sourceMappingURL=env.validation.js.map