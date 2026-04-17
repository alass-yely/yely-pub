import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateKycRecordDto } from './dto/create-kyc-record.dto';
import { KycRecordsQueryDto } from './dto/kyc-records-query.dto';
import { ReviewKycRecordDto } from './dto/review-kyc-record.dto';
import { KycRecordResponse, KycService } from './kyc.service';
export declare class KycController {
    private readonly kycService;
    constructor(kycService: KycService);
    findAll(query: KycRecordsQueryDto): Promise<PaginatedResponse<KycRecordResponse>>;
    findById(id: string): Promise<KycRecordResponse>;
    create(dto: CreateKycRecordDto): Promise<KycRecordResponse>;
    review(id: string, dto: ReviewKycRecordDto): Promise<KycRecordResponse>;
}
