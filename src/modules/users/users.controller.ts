import { Body, Controller, Get, Param, Patch, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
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
import { ActivateUserDto } from './dto/activate-user.dto';
import { SuspendUserDto } from './dto/suspend-user.dto';
import { UserProfileResponse, UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, AccountActiveGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: "Récupérer le profil de l'utilisateur courant" })
  @ApiOkResponse({ description: 'Profil utilisateur retourné' })
  @ApiNotFoundResponse({ description: 'Utilisateur introuvable' })
  @Get('me')
  me(@CurrentUser() user: CurrentUserInterface): Promise<UserProfileResponse> {
    return this.usersService.getCurrentProfile(user.id);
  }

  @ApiOperation({
    summary: 'Activer un compte utilisateur (endpoint foundation)',
  })
  @ApiParam({ name: 'id', description: "Identifiant de l'utilisateur", format: 'uuid' })
  @ApiBody({ type: ActivateUserDto })
  @ApiOkResponse({ description: 'Compte utilisateur activé' })
  @ApiNotFoundResponse({ description: 'Utilisateur introuvable' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Patch(':id/activate')
  activate(
    @Param('id') id: string,
    @Body() dto: ActivateUserDto,
    @CurrentUser() currentUser: CurrentUserInterface,
  ): Promise<UserProfileResponse> {
    return this.usersService.activateUser(id, dto, currentUser.id);
  }

  @ApiOperation({
    summary: 'Suspendre un compte utilisateur (endpoint foundation)',
  })
  @ApiParam({ name: 'id', description: "Identifiant de l'utilisateur", format: 'uuid' })
  @ApiBody({ type: SuspendUserDto })
  @ApiOkResponse({ description: 'Compte utilisateur suspendu' })
  @ApiNotFoundResponse({ description: 'Utilisateur introuvable' })
  @Roles(UserRole.YELY_ADMIN)
  @UseGuards(RolesGuard)
  @Patch(':id/suspend')
  suspend(
    @Param('id') id: string,
    @Body() dto: SuspendUserDto,
    @CurrentUser() currentUser: CurrentUserInterface,
  ): Promise<UserProfileResponse> {
    return this.usersService.suspendUser(id, dto, currentUser.id);
  }
}
