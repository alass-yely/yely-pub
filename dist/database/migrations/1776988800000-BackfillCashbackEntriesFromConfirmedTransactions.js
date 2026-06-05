"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BackfillCashbackEntriesFromConfirmedTransactions1776988800000 = void 0;
class BackfillCashbackEntriesFromConfirmedTransactions1776988800000 {
    name = 'BackfillCashbackEntriesFromConfirmedTransactions1776988800000';
    async up(queryRunner) {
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
    async down(_queryRunner) {
    }
}
exports.BackfillCashbackEntriesFromConfirmedTransactions1776988800000 = BackfillCashbackEntriesFromConfirmedTransactions1776988800000;
//# sourceMappingURL=1776988800000-BackfillCashbackEntriesFromConfirmedTransactions.js.map