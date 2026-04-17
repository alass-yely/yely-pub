"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddNotificationsTable1775952000000 = void 0;
const typeorm_1 = require("typeorm");
class AddNotificationsTable1775952000000 {
    name = 'AddNotificationsTable1775952000000';
    async up(queryRunner) {
        await queryRunner.createTable(new typeorm_1.Table({
            name: 'notifications',
            columns: [
                {
                    name: 'id',
                    type: 'uuid',
                    isPrimary: true,
                    default: 'gen_random_uuid()',
                },
                {
                    name: 'createdAt',
                    type: 'timestamptz',
                    default: 'now()',
                },
                {
                    name: 'updatedAt',
                    type: 'timestamptz',
                    default: 'now()',
                },
                {
                    name: 'deletedAt',
                    type: 'timestamptz',
                    isNullable: true,
                },
                {
                    name: 'user_id',
                    type: 'uuid',
                },
                {
                    name: 'type',
                    type: 'varchar',
                    length: '80',
                },
                {
                    name: 'title',
                    type: 'varchar',
                    length: '180',
                },
                {
                    name: 'message',
                    type: 'varchar',
                },
                {
                    name: 'data',
                    type: 'jsonb',
                    isNullable: true,
                },
                {
                    name: 'is_read',
                    type: 'boolean',
                    default: false,
                },
                {
                    name: 'read_at',
                    type: 'timestamptz',
                    isNullable: true,
                },
            ],
        }));
        await queryRunner.createIndex('notifications', new typeorm_1.TableIndex({
            name: 'idx_notifications_user_id',
            columnNames: ['user_id'],
        }));
        await queryRunner.createIndex('notifications', new typeorm_1.TableIndex({
            name: 'idx_notifications_is_read',
            columnNames: ['is_read'],
        }));
        await queryRunner.createForeignKey('notifications', new typeorm_1.TableForeignKey({
            name: 'fk_notifications_user_id',
            columnNames: ['user_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
        }));
    }
    async down(queryRunner) {
        await queryRunner.dropTable('notifications', true);
    }
}
exports.AddNotificationsTable1775952000000 = AddNotificationsTable1775952000000;
//# sourceMappingURL=1775952000000-AddNotificationsTable.js.map