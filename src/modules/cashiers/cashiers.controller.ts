import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CashierTransactionsQueryDto } from './dto/cashier-transactions-query.dto';
import { CashiersService } from './cashiers.service';

@ApiTags('Cashiers')
@ApiBearerAuth()
@Controller('cashiers')
@UseGuards(JwtAuthGuard, AccountActiveGuard, RolesGuard)
export class CashiersController {
  constructor(private readonly cashiersService: CashiersService) {}

  @ApiOperation({ summary: 'Lister les transactions personnelles du CASHIER connecté' })
  @ApiOkResponse({ description: 'Liste paginée des transactions du cashier' })
  @ApiUnauthorizedResponse({ description: 'Token JWT invalide ou absent' })
  @ApiForbiddenResponse({ description: 'Accès réservé au rôle CASHIER' })
  @Roles(UserRole.CASHIER)
  @Get('me/transactions')
  findMyTransactions(
    @CurrentUser() currentUser: CurrentUserInterface,
    @Query() query: CashierTransactionsQueryDto,
  ): Promise<PaginatedResponse<unknown>> {
    return this.cashiersService.findMyTransactions(currentUser.id, query);
  }
}
