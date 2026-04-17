"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const data_source_1 = __importDefault(require("../data-source"));
const admin_seed_1 = require("./admin.seed");
const station_brands_seed_1 = require("./station-brands.seed");
const resolveSeedName = () => {
    const cliArg = process.argv[2]?.trim().toLowerCase();
    if (!cliArg || cliArg === 'all') {
        return 'all';
    }
    if (cliArg === 'admin' || cliArg === 'station-brands') {
        return cliArg;
    }
    throw new Error(`Unknown seed "${cliArg}". Allowed: admin | station-brands | all`);
};
const runSeed = async () => {
    const seedName = resolveSeedName();
    try {
        await data_source_1.default.initialize();
        if (seedName === 'admin' || seedName === 'all') {
            await (0, admin_seed_1.seedAdminUser)(data_source_1.default);
        }
        if (seedName === 'station-brands' || seedName === 'all') {
            await (0, station_brands_seed_1.seedStationBrands)(data_source_1.default);
        }
    }
    catch (error) {
        process.stderr.write(`Seed execution failed: ${String(error)}\n`);
        process.exitCode = 1;
    }
    finally {
        if (data_source_1.default.isInitialized) {
            await data_source_1.default.destroy();
        }
    }
};
void runSeed();
//# sourceMappingURL=run-seed.js.map