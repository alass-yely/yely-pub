"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddUsersEmailColumn1776384000000 = void 0;
const typeorm_1 = require("typeorm");
class AddUsersEmailColumn1776384000000 {
    name = 'AddUsersEmailColumn1776384000000';
    async up(queryRunner) {
        const table = await queryRunner.getTable('users');
        if (!table) {
            return;
        }
        if (!table.findColumnByName('email')) {
            await queryRunner.addColumn('users', new typeorm_1.TableColumn({
                name: 'email',
                type: 'varchar',
                length: '150',
                isNullable: true,
            }));
        }
        await queryRunner.query(`
        UPDATE users
        SET email = LOWER(TRIM(email))
        WHERE email IS NOT NULL
      `);
        const duplicateEmails = await queryRunner.query(`
        SELECT LOWER(TRIM(email)) AS normalized_email
        FROM users
        WHERE email IS NOT NULL
        GROUP BY LOWER(TRIM(email))
        HAVING COUNT(*) > 1
        LIMIT 5
      `);
        if (duplicateEmails.length > 0) {
            throw new Error('Cannot create uq_users_email: duplicate user emails found.');
        }
        const refreshedTable = await queryRunner.getTable('users');
        if (!refreshedTable) {
            return;
        }
        if (!refreshedTable.indices.some((index) => index.name === 'uq_users_email')) {
            await queryRunner.createIndex('users', new typeorm_1.TableIndex({
                name: 'uq_users_email',
                columnNames: ['email'],
                isUnique: true,
            }));
        }
    }
    async down(queryRunner) {
        const table = await queryRunner.getTable('users');
        if (!table) {
            return;
        }
        if (table.indices.some((index) => index.name === 'uq_users_email')) {
            await queryRunner.dropIndex('users', 'uq_users_email');
        }
        if (table.findColumnByName('email')) {
            await queryRunner.dropColumn('users', 'email');
        }
    }
}
exports.AddUsersEmailColumn1776384000000 = AddUsersEmailColumn1776384000000;
//# sourceMappingURL=1776384000000-AddUsersEmailColumn.js.map