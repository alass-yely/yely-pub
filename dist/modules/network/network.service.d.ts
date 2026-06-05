import { DataSource, Repository } from 'typeorm';
import { NetworkLinkStatus } from '../../common/enums/network-link-status.enum';
import { NetworkLinkType } from '../../common/enums/network-link-type.enum';
import { ReferralBonusStatus } from '../../common/enums/referral-bonus-status.enum';
import { UserRole } from '../../common/enums/user-role.enum';
import type { CurrentUser } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { DriverOrganizationMembership } from '../organizations/entities/driver-organization-membership.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { Transaction } from '../transactions/entities/transaction.entity';
import { User } from '../users/entities/user.entity';
import { ApplyAffiliationCodeDto } from './dto/apply-affiliation-code.dto';
import { CreateNetworkLinkDto } from './dto/create-network-link.dto';
import { ListNetworkLinksQueryDto } from './dto/list-network-links-query.dto';
import { UpdateNetworkLinkStatusDto } from './dto/update-network-link-status.dto';
import { NetworkLink } from './entities/network-link.entity';
type NetworkUserSummary = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    status: User['status'];
};
type NetworkOrganizationSummary = {
    id: string;
    name: string;
    affiliationCode: string;
    status: Organization['status'];
};
export type NetworkLinkResponse = {
    id: string;
    type: NetworkLinkType;
    status: NetworkLinkStatus;
    codeUsed: string;
    sourceUser: NetworkUserSummary | null;
    sourceOrganization: NetworkOrganizationSummary | null;
    targetDriver: NetworkUserSummary;
    createdAt: Date;
    updatedAt: Date;
};
type DriverAffiliationOrganization = {
    id: string;
    name: string;
    affiliationCode: string;
    status: Organization['status'];
};
type DriverAffiliationMembership = {
    id: string;
    organizationId: string;
    driverId: string;
    isActive: boolean;
    approvedAt: Date | null;
};
type DriverAffiliationNetworkLink = {
    id: string;
    type: NetworkLinkType;
    status: NetworkLinkStatus;
    codeUsed: string;
};
type PublicReferralDriverPreview = {
    id: string;
    firstName: string;
    lastName: string;
    role: UserRole.DRIVER;
};
type PublicAffiliationOrganizationPreview = {
    id: string;
    name: string;
    affiliationCode: string;
    status: Organization['status'];
};
export type DriverAffiliationResponse = {
    organization: DriverAffiliationOrganization;
    membership: DriverAffiliationMembership | null;
    networkLink: DriverAffiliationNetworkLink | null;
};
export type ApplyAffiliationResult = {
    driver: NetworkUserSummary;
    organization: DriverAffiliationOrganization;
    networkLink: DriverAffiliationNetworkLink;
    membership: DriverAffiliationMembership;
    alreadyActive: boolean;
};
export type NetworkPublicReferralPreviewResponse = {
    valid: true;
    driver: PublicReferralDriverPreview;
} | {
    valid: false;
};
export type NetworkPublicAffiliationPreviewResponse = {
    valid: true;
    organization: PublicAffiliationOrganizationPreview;
} | {
    valid: false;
};
type DriverReferralSummaryItem = {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    status: User['status'];
    createdAt: Date;
};
export type DriverReferralSummaryResponse = {
    referralCode: string | null;
    shareLink: string | null;
    invitationCount: number;
    referredDrivers: DriverReferralSummaryItem[];
};
type DriverReferralBonusSummaryItem = {
    driverId: string;
    firstName: string;
    lastName: string;
    phone: string;
    confirmedTransactionsCount: number;
    bonusStatus: ReferralBonusStatus;
    bonusAmount: number;
};
export type DriverReferralBonusSummaryResponse = {
    totalReferralsCount: number;
    pendingReferralsCount: number;
    eligibleReferralsCount: number;
    pendingBonusAmount: number;
    availableBonusAmount: number;
    referrals: DriverReferralBonusSummaryItem[];
};
export declare class NetworkService {
    private readonly networkLinksRepository;
    private readonly usersRepository;
    private readonly organizationsRepository;
    private readonly membershipsRepository;
    private readonly transactionsRepository;
    private readonly dataSource;
    constructor(networkLinksRepository: Repository<NetworkLink>, usersRepository: Repository<User>, organizationsRepository: Repository<Organization>, membershipsRepository: Repository<DriverOrganizationMembership>, transactionsRepository: Repository<Transaction>, dataSource: DataSource);
    findAll(filters: ListNetworkLinksQueryDto): Promise<PaginatedResponse<NetworkLinkResponse>>;
    findById(id: string): Promise<NetworkLinkResponse>;
    previewReferralCode(code: string): Promise<NetworkPublicReferralPreviewResponse>;
    previewAffiliationCode(code: string): Promise<NetworkPublicAffiliationPreviewResponse>;
    getDriverReferralSummary(driverId: string): Promise<DriverReferralSummaryResponse>;
    getReferralBonusSummaryForDriver(driverId: string): Promise<DriverReferralBonusSummaryResponse>;
    create(dto: CreateNetworkLinkDto): Promise<NetworkLinkResponse>;
    updateStatus(id: string, dto: UpdateNetworkLinkStatusDto): Promise<NetworkLinkResponse>;
    activate(id: string): Promise<NetworkLinkResponse>;
    reject(id: string): Promise<NetworkLinkResponse>;
    applyAffiliationCode(currentUser: CurrentUser, dto: ApplyAffiliationCodeDto): Promise<ApplyAffiliationResult>;
    getActiveAffiliationForDriver(driverId: string): Promise<DriverAffiliationResponse | null>;
    private validatePayloadByType;
    private ensureNoLogicalDuplicate;
    private toResponse;
    private toUserSummary;
    private toOrganizationSummary;
    private toAffiliationLinkSummary;
    private toMembershipSummary;
}
export {};
