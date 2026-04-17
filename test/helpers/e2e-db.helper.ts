import { DataSource } from 'typeorm';

export const clearDatabase = async (dataSource: DataSource): Promise<void> => {
  const tableNames = dataSource.entityMetadatas.map(
    (metadata) => `"${metadata.tableName}"`,
  );

  if (tableNames.length === 0) {
    return;
  }

  await dataSource.query(
    `TRUNCATE TABLE ${tableNames.join(', ')} RESTART IDENTITY CASCADE`,
  );
};
