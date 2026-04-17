import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { AppModule } from '../../src/app.module';

export type E2eAppContext = {
  app: INestApplication;
  dataSource: DataSource;
};

export const createE2eApp = async (): Promise<E2eAppContext> => {
  const moduleFixture: TestingModule = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication();
  await app.init();

  const dataSource = app.get(DataSource);
  await dataSource.runMigrations();

  return { app, dataSource };
};

export const closeE2eApp = async (app?: INestApplication): Promise<void> => {
  if (!app) {
    return;
  }

  await app.close();
};
