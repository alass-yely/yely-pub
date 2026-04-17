import { AppBaseEntity } from '../../../common/base/base.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';
export declare class FraudAlert extends AppBaseEntity {
    transactionId: string;
    ruleCode: string;
    reason: string;
    isResolved: boolean;
    resolvedById: string | null;
    resolvedAt: Date | null;
    transaction: Transaction;
}
