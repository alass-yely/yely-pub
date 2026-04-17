import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateKycRecordDto } from './dto/create-kyc-record.dto';
import { KycRecordsQueryDto } from './dto/kyc-records-query.dto';
import { ReviewKycRecordDto } from './dto/review-kyc-record.dto';
import { KycRecordResponse, KycService } from './kyc.service';

@ApiTags('KYC')
@ApiBearerAuth()
@Controller('kyc')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.YELY_ADMIN)
@ApiForbiddenResponse({ description: 'Accès réservé à YELY_ADMIN' })
export class KycController {
  constructor(private readonly kycService: KycService) {}

  @ApiOperation({ summary: 'Lister les KYC records' })
  @ApiOkResponse({ description: 'Liste des KYC records' })
  @Get('records')
  findAll(
    @Query() query: KycRecordsQueryDto,
  ): Promise<PaginatedResponse<KycRecordResponse>> {
    return this.kycService.findAll(query);
  }

  @ApiOperation({ summary: 'Obtenir un KYC record par identifiant' })
  @ApiParam({ name: 'id', description: 'Identifiant du KYC record', format: 'uuid' })
  @ApiOkResponse({ description: 'KYC record trouvé' })
  @ApiNotFoundResponse({ description: 'KYC record introuvable' })
  @Get('records/:id')
  findById(@Param('id') id: string): Promise<KycRecordResponse> {
    return this.kycService.findById(id);
  }

  @ApiOperation({ summary: 'Créer un KYC record en attente' })
  @ApiBody({ type: CreateKycRecordDto })
  @ApiOkResponse({ description: 'KYC record créé' })
  @ApiNotFoundResponse({ description: 'Station ou organization introuvable' })
  @Post('records')
  create(@Body() dto: CreateKycRecordDto): Promise<KycRecordResponse> {
    return this.kycService.create(dto);
  }

  @ApiOperation({ summary: 'Revoir un KYC record (APPROVED ou REJECTED)' })
  @ApiParam({ name: 'id', description: 'Identifiant du KYC record', format: 'uuid' })
  @ApiBody({ type: ReviewKycRecordDto })
  @ApiOkResponse({ description: 'KYC record revu' })
  @ApiNotFoundResponse({ description: 'KYC record ou cible introuvable' })
  @Patch('records/:id/review')
  review(
    @Param('id') id: string,
    @Body() dto: ReviewKycRecordDto,
  ): Promise<KycRecordResponse> {
    return this.kycService.review(id, dto);
  }
}
