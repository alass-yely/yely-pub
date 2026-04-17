import AppDataSource from '../data-source';
import { seedAdminUser } from '../seeds/admin.seed';
import { seedStationBrands } from '../seeds/station-brands.seed';

type SeedMode = 'none' | 'admin' | 'station-brands' | 'all';

const resolveSeedMode = (): SeedMode => {
  const raw = process.argv.find((arg) => arg.startsWith('--seed=')) ?? '';
  const value = raw.replace('--seed=', '').trim().toLowerCase();

  if (!value || value === 'all') {
    return 'all';
  }

  if (value === 'none' || value === 'admin' || value === 'station-brands') {
    return value;
  }

  throw new Error(
    `Invalid --seed value "${value}". Allowed: none | admin | station-brands | all`,
  );
};

const assertSafeResetContext = (): void => {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to reset database in production');
  }

  if (process.env.CONFIRM_RESET !== 'YES') {
    throw new Error(
      'Database reset is destructive. Re-run with CONFIRM_RESET=YES',
    );
  }
};

const run = async (): Promise<void> => {
  const seedMode = resolveSeedMode();
  assertSafeResetContext();

  try {
    await AppDataSource.initialize();

    process.stdout.write('Dropping database...\n');
    await AppDataSource.dropDatabase();

    process.stdout.write('Running migrations...\n');
    await AppDataSource.runMigrations();

    if (seedMode === 'admin' || seedMode === 'all') {
      process.stdout.write('Seeding admin...\n');
      await seedAdminUser(AppDataSource);
    }

    if (seedMode === 'station-brands' || seedMode === 'all') {
      process.stdout.write('Seeding station brands...\n');
      await seedStationBrands(AppDataSource);
    }

    process.stdout.write('Database reset complete.\n');
  } catch (error) {
    process.stderr.write(`Database reset failed: ${String(error)}\n`);
    process.exitCode = 1;
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
};

void run();
