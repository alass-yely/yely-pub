"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnforceOrganizationOwnerRegistrationConstraints1776297600000 = void 0;
const typeorm_1 = require("typeorm");
class EnforceOrganizationOwnerRegistrationConstraints1776297600000 {
    name = 'EnforceOrganizationOwnerRegistrationConstraints1776297600000';
    async up(queryRunner) {
        const table = await queryRunner.getTable('organizations');
        if (!table) {
            return;
        }
        const organizationsWithNullRccm = await queryRunner.query(`
        SELECT id
        FROM organizations
        WHERE rccm IS NULL
        LIMIT 5
      `);
        if (organizationsWithNullRccm.length > 0) {
            throw new Error('Cannot enforce NOT NULL on organizations.rccm: some organizations have NULL RCCM.');
        }
        await queryRunner.query(`
        ALTER TABLE organizations
        ALTER COLUMN rccm SET NOT NULL
      `);
        await queryRunner.query(`
        UPDATE organizations
        SET email = LOWER(TRIM(email))
        WHERE email IS NOT NULL
      `);
        const organizationsWithNullEmail = await queryRunner.query(`
        SELECT id
        FROM organizations
        WHERE email IS NULL
        LIMIT 5
      `);
        if (organizationsWithNullEmail.length > 0) {
            throw new Error('Cannot enforce NOT NULL on organizations.email: some organizations have NULL email.');
        }
        const organizationsWithDuplicateEmails = await queryRunner.query(`
        SELECT LOWER(TRIM(email)) AS normalized_email
        FROM organizations
        WHERE email IS NOT NULL
        GROUP BY LOWER(TRIM(email))
        HAVING COUNT(*) > 1
        LIMIT 5
      `);
        if (organizationsWithDuplicateEmails.length > 0) {
            throw new Error('Cannot create uq_organizations_email: duplicate organization emails found.');
        }
        const refreshedTable = await queryRunner.getTable('organizations');
        if (!refreshedTable) {
            return;
        }
        if (refreshedTable.findColumnByName('email')?.isNullable === true) {
            await queryRunner.query(`
          ALTER TABLE organizations
          ALTER COLUMN email SET NOT NULL
        `);
        }
        if (!refreshedTable.indices.some((index) => index.name === 'uq_organizations_rccm')) {
            await queryRunner.createIndex('organizations', new typeorm_1.TableIndex({
                name: 'uq_organizations_rccm',
                columnNames: ['rccm'],
                isUnique: true,
            }));
        }
        if (!refreshedTable.indices.some((index) => index.name === 'uq_organizations_email')) {
            await queryRunner.createIndex('organizations', new typeorm_1.TableIndex({
                name: 'uq_organizations_email',
                columnNames: ['email'],
                isUnique: true,
            }));
        }
    }
    async down(queryRunner) {
        const table = await queryRunner.getTable('organizations');
        if (!table) {
            return;
        }
        if (table.indices.some((index) => index.name === 'uq_organizations_email')) {
            await queryRunner.dropIndex('organizations', 'uq_organizations_email');
        }
        await queryRunner.query(`
        ALTER TABLE organizations
        ALTER COLUMN email DROP NOT NULL
      `);
        await queryRunner.query(`
        ALTER TABLE organizations
        ALTER COLUMN rccm DROP NOT NULL
      `);
    }
}
exports.EnforceOrganizationOwnerRegistrationConstraints1776297600000 = EnforceOrganizationOwnerRegistrationConstraints1776297600000;
//# sourceMappingURL=1776297600000-EnforceOrganizationOwnerRegistrationConstraints.js.map