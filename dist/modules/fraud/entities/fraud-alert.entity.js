"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FraudAlert = void 0;
const base_entity_1 = require("../../../common/base/base.entity");
const transaction_entity_1 = require("../../transactions/entities/transaction.entity");
const typeorm_1 = require("typeorm");
let FraudAlert = class FraudAlert extends base_entity_1.AppBaseEntity {
    transactionId;
    ruleCode;
    reason;
    isResolved;
    resolvedById;
    resolvedAt;
    transaction;
};
exports.FraudAlert = FraudAlert;
__decorate([
    (0, typeorm_1.Index)('idx_fraud_alerts_transaction_id', ['transactionId']),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'transaction_id' }),
    __metadata("design:type", String)
], FraudAlert.prototype, "transactionId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', name: 'rule_code', length: 100 }),
    __metadata("design:type", String)
], FraudAlert.prototype, "ruleCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar' }),
    __metadata("design:type", String)
], FraudAlert.prototype, "reason", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', name: 'is_resolved', default: false }),
    __metadata("design:type", Boolean)
], FraudAlert.prototype, "isResolved", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'uuid', name: 'resolved_by_id', nullable: true }),
    __metadata("design:type", Object)
], FraudAlert.prototype, "resolvedById", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamptz', name: 'resolved_at', nullable: true }),
    __metadata("design:type", Object)
], FraudAlert.prototype, "resolvedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => transaction_entity_1.Transaction, { nullable: false }),
    (0, typeorm_1.JoinColumn)({ name: 'transaction_id' }),
    __metadata("design:type", transaction_entity_1.Transaction)
], FraudAlert.prototype, "transaction", void 0);
exports.FraudAlert = FraudAlert = __decorate([
    (0, typeorm_1.Entity)('fraud_alerts'),
    (0, typeorm_1.Index)('idx_fraud_alerts_is_resolved', ['isResolved'])
], FraudAlert);
//# sourceMappingURL=fraud-alert.entity.js.map