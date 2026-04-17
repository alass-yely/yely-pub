import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateFraudAlertDto } from './dto/create-fraud-alert.dto';
import { FraudAlertsQueryDto } from './dto/fraud-alerts-query.dto';
import { ResolveFraudAlertDto } from './dto/resolve-fraud-alert.dto';
import { FraudAlertResponse, FraudService } from './fraud.service';
export declare class FraudController {
    private readonly fraudService;
    constructor(fraudService: FraudService);
    createFromTransaction(dto: CreateFraudAlertDto): Promise<FraudAlertResponse[]>;
    findAll(query: FraudAlertsQueryDto): Promise<PaginatedResponse<FraudAlertResponse>>;
    findById(id: string): Promise<FraudAlertResponse>;
    resolveAlert(id: string, dto: ResolveFraudAlertDto): Promise<FraudAlertResponse>;
}
