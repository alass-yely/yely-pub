"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const data_source_1 = __importDefault(require("../data-source"));
const admin_seed_1 = require("../seeds/admin.seed");
const station_brands_seed_1 = require("../seeds/station-brands.seed");
const resolveSeedMode = () => {
    const raw = process.argv.find((arg) => arg.startsWith('--seed=')) ?? '';
    const value = raw.replace('--seed=', '').trim().toLowerCase();
    if (!value || value === 'all') {
        return 'all';
    }
    if (value === 'none' || value === 'admin' || value === 'station-brands') {
        return value;
    }
    throw new Error(`Invalid --seed value "${value}". Allowed: none | admin | station-brands | all`);
};
const assertSafeResetContext = () => {
    if (process.env.NODE_ENV === 'production') {
        throw new Error('Refusing to reset database in production');
    }
    if (process.env.CONFIRM_RESET !== 'YES') {
        throw new Error('Database reset is destructive. Re-run with CONFIRM_RESET=YES');
    }
};
const run = async () => {
    const seedMode = resolveSeedMode();
    assertSafeResetContext();
    try {
        await data_source_1.default.initialize();
        process.stdout.write('Dropping database...\n');
        await data_source_1.default.dropDatabase();
        process.stdout.write('Running migrations...\n');
        await data_source_1.default.runMigrations();
        if (seedMode === 'admin' || seedMode === 'all') {
            process.stdout.write('Seeding admin...\n');
            await (0, admin_seed_1.seedAdminUser)(data_source_1.default);
        }
        if (seedMode === 'station-brands' || seedMode === 'all') {
            process.stdout.write('Seeding station brands...\n');
            await (0, station_brands_seed_1.seedStationBrands)(data_source_1.default);
        }
        process.stdout.write('Database reset complete.\n');
    }
    catch (error) {
        process.stderr.write(`Database reset failed: ${String(error)}\n`);
        process.exitCode = 1;
    }
    finally {
        if (data_source_1.default.isInitialized) {
            await data_source_1.default.destroy();
        }
    }
};
void run();
//# sourceMappingURL=reset-local-db.js.map