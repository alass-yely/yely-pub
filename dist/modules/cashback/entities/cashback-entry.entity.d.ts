import { AppBaseEntity } from '../../../common/base/base.entity';
import { CashbackSource } from '../../../common/enums/cashback-source.enum';
import { StationBrand } from '../../station-brands/entities/station-brand.entity';
import { Station } from '../../stations/entities/station.entity';
import { Transaction } from '../../transactions/entities/transaction.entity';
import { User } from '../../users/entities/user.entity';
export declare class CashbackEntry extends AppBaseEntity {
    driverId: string;
    stationId: string;
    stationBrandId: string;
    transactionId: string;
    source: CashbackSource;
    liters: string;
    rate: string;
    amount: string;
    driver: User;
    station: Station;
    stationBrand: StationBrand;
    transaction: Transaction;
}
