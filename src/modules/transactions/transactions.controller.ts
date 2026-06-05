import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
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
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums/user-role.enum';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionListQueryDto } from './dto/transaction-list-query.dto';
import { TransactionResponse, TransactionsService } from './transactions.service';

@ApiTags('Transactions')
@ApiBearerAuth()
@Controller('transactions')
@UseGuards(JwtAuthGuard, AccountActiveGuard)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @ApiOperation({ summary: 'Créer une transaction carburant' })
  @ApiBody({ type: CreateTransactionDto })
  @ApiOkResponse({
    description:
      'Transaction créée et confirmée. Pour CASHIER, station/pump/workSession sont dérivés de la session OPEN.',
  })
  @ApiNotFoundResponse({ description: 'Driver, station ou organisation introuvable' })
  @ApiForbiddenResponse({
    description: 'Opération réservée à CASHIER ou STATION_MANAGER',
  })
  @Roles(UserRole.CASHIER, UserRole.STATION_MANAGER)
  @UseGuards(RolesGuard)
  @Post()
  create(
    @Body() dto: CreateTransactionDto,
    @CurrentUser() user: CurrentUserInterface,
  ): Promise<TransactionResponse> {
    return this.transactionsService.create(dto, user);
  }

  @ApiOperation({ summary: 'Lister les transactions' })
  @ApiOkResponse({ description: 'Liste des transactions' })
  @ApiForbiddenResponse({ description: 'Opération réservée à YELY_ADMIN' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Get()
  findAll(
    @Query() query: TransactionListQueryDto,
  ): Promise<PaginatedResponse<TransactionResponse>> {
    return this.transactionsService.findAll(query);
  }

  @ApiOperation({ summary: 'Obtenir une transaction par identifiant' })
  @ApiParam({ name: 'id', description: 'Identifiant de la transaction', format: 'uuid' })
  @ApiOkResponse({ description: 'Transaction trouvée' })
  @ApiNotFoundResponse({ description: 'Transaction introuvable' })
  @ApiForbiddenResponse({ description: 'Opération réservée à YELY_ADMIN' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Get(':id')
  findById(@Param('id') id: string): Promise<TransactionResponse> {
    return this.transactionsService.findById(id);
  }
}
