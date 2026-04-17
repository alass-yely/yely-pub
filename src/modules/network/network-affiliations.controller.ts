import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { ApplyAffiliationCodeDto } from './dto/apply-affiliation-code.dto';
import { ApplyAffiliationResultDto } from './dto/apply-affiliation-result.dto';
import { NetworkService } from './network.service';

@ApiTags('Network')
@ApiBearerAuth()
@Controller('network')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
@Roles(UserRole.DRIVER)
@ApiForbiddenResponse({ description: 'Accès réservé aux chauffeurs actifs' })
export class NetworkAffiliationsController {
  constructor(private readonly networkService: NetworkService) {}

  @ApiOperation({ summary: "Appliquer un code d'affiliation organization" })
  @ApiBody({ type: ApplyAffiliationCodeDto })
  @ApiOkResponse({
    description: 'Affiliation appliquée',
    type: ApplyAffiliationResultDto,
  })
  @Post('affiliations/apply')
  applyAffiliationCode(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Body() dto: ApplyAffiliationCodeDto,
  ): Promise<ApplyAffiliationResultDto> {
    return this.networkService.applyAffiliationCode(currentUser, dto);
  }
}
