import { AppBaseEntity } from '../../../common/base/base.entity';
import { FuelType } from '../../../common/enums/fuel-type.enum';
import { TransactionStatus } from '../../../common/enums/transaction-status.enum';
import { Organization } from '../../organizations/entities/organization.entity';
import { Station } from '../../stations/entities/station.entity';
import { User } from '../../users/entities/user.entity';
export declare class Transaction extends AppBaseEntity {
    reference: string;
    driverId: string;
    cashierId: string;
    stationId: string;
    organizationId: string | null;
    fuelType: FuelType;
    liters: string;
    amount: string;
    pumpPhotoUrl: string;
    cashbackRatePerLiter: string;
    cashbackAmount: string;
    status: TransactionStatus;
    confirmedAt: Date | null;
    cancellationReason: string | null;
    isFlagged: boolean;
    flagReason: string | null;
    driver: User;
    cashier: User;
    station: Station;
    organization: Organization | null;
}
