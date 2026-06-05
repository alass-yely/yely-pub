import { MigrationInterface, QueryRunner } from 'typeorm';

export class BackfillCashbackEntriesFromConfirmedTransactions1776988800000
  implements MigrationInterface
{
  name = 'BackfillCashbackEntriesFromConfirmedTransactions1776988800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO cashback_entries (
        id,
        driver_id,
        station_id,
        station_brand_id,
        transaction_id,
        source,
        liters,
        rate,
        amount,
        "createdAt",
        "updatedAt"
      )
      SELECT
        gen_random_uuid(),
        t.driver_id,
        t.station_id,
        s.brand_id,
        t.id,
        'TRANSACTION'::cashback_source_enum,
        t.liters,
        t.cashback_rate_per_liter,
        t.cashback_amount,
        NOW(),
        NOW()
      FROM transactions t
      INNER JOIN stations s ON s.id = t.station_id
      WHERE t.status = 'CONFIRMED'::transaction_status_enum
        AND t.driver_id IS NOT NULL
        AND t.station_id IS NOT NULL
        AND t.cashback_rate_per_liter IS NOT NULL
        AND t.cashback_amount IS NOT NULL
      ON CONFLICT (transaction_id) DO NOTHING
    `);
  }

  public async down(_queryRunner: QueryRunner): Promise<void> {
    // Intentionally no-op for production safety:
    // this migration backfills historical ledger rows and should not
    // remove potentially valid cashback entries on rollback.
  }
}
