import AppDataSource from '../data-source';
import { seedAdminUser } from './admin.seed';
import { seedStationBrands } from './station-brands.seed';

type SeedName = 'admin' | 'station-brands' | 'all';

const resolveSeedName = (): SeedName => {
  const cliArg = process.argv[2]?.trim().toLowerCase();

  if (!cliArg || cliArg === 'all') {
    return 'all';
  }

  if (cliArg === 'admin' || cliArg === 'station-brands') {
    return cliArg;
  }

  throw new Error(
    `Unknown seed "${cliArg}". Allowed: admin | station-brands | all`,
  );
};

const runSeed = async (): Promise<void> => {
  const seedName = resolveSeedName();

  try {
    await AppDataSource.initialize();

    if (seedName === 'admin' || seedName === 'all') {
      await seedAdminUser(AppDataSource);
    }

    if (seedName === 'station-brands' || seedName === 'all') {
      await seedStationBrands(AppDataSource);
    }
  } catch (error) {
    process.stderr.write(`Seed execution failed: ${String(error)}\n`);
    process.exitCode = 1;
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
};

void runSeed();
