import 'dotenv/config';
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import {
  createDatabaseConfig,
  toDataSourceOptions,
} from '../config/database.config';

const databaseConfig = createDatabaseConfig(process.env);
const dataSource = new DataSource(toDataSourceOptions(databaseConfig));

export default dataSource;
