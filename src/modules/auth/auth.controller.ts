import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConflictResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AccountActiveGuard } from '../../common/guards/account-active.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import type { CurrentUser as CurrentUserInterface } from '../../common/interfaces/current-user.interface';
import { LoginDto } from './dto/login.dto';
import { AuthRegisterOrganizationOwnerResponseDto } from './dto/auth-register-organization-owner-response.dto';
import { AuthLoginResponseDto } from './dto/auth-login-response.dto';
import { AuthTokensResponseDto } from './dto/auth-tokens-response.dto';
import { RegisterDriverDto } from './dto/register-driver.dto';
import { RegisterOrganizationOwnerDto } from './dto/register-organization-owner.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { StationCashierLoginDto } from './dto/station-cashier-login.dto';
import { AuthService } from './auth.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Connexion avec téléphone et PIN' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({
    description: 'Connexion réussie',
    type: AuthLoginResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Identifiants invalides' })
  @Post('login')
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @ApiOperation({
    summary: 'Connexion pompiste CASHIER via stationCode + phone + PIN',
  })
  @ApiBody({ type: StationCashierLoginDto })
  @ApiOkResponse({ description: 'Connexion pompiste réussie' })
  @ApiUnauthorizedResponse({ description: 'Invalid station code, phone or PIN' })
  @Post('station/cashier/login')
  stationCashierLogin(@Body() dto: StationCashierLoginDto) {
    return this.authService.loginStationCashier(dto);
  }

  @ApiOperation({ summary: "Inscription autonome d'un chauffeur DRIVER" })
  @ApiBody({ type: RegisterDriverDto })
  @ApiOkResponse({
    description: 'Inscription DRIVER réussie',
    type: AuthLoginResponseDto,
  })
  @Post('drivers/register')
  registerDriver(@Body() registerDto: RegisterDriverDto) {
    return this.authService.registerDriver(registerDto);
  }

  @ApiOperation({
    summary:
      "Inscription autonome d'un propriétaire d'organisation ORG_OWNER",
  })
  @ApiBody({ type: RegisterOrganizationOwnerDto })
  @ApiOkResponse({
    description: 'Inscription ORG_OWNER réussie',
    type: AuthRegisterOrganizationOwnerResponseDto,
  })
  @ApiConflictResponse({
    description: 'Téléphone ou RCCM déjà utilisé',
  })
  @ApiBadRequestResponse({ description: "Données d'inscription invalides" })
  @Post('organizations/register')
  registerOrganizationOwner(
    @Body() registerDto: RegisterOrganizationOwnerDto,
  ) {
    return this.authService.registerOrganizationOwner(registerDto);
  }

  @ApiOperation({ summary: "Rafraîchir les jetons d'authentification" })
  @ApiBody({ type: RefreshTokenDto })
  @ApiOkResponse({
    description: 'Jetons rafraîchis',
    type: AuthTokensResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Refresh token invalide' })
  @Post('refresh')
  refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refreshToken(refreshTokenDto);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: "Récupérer l'utilisateur courant depuis le token" })
  @ApiOkResponse({ description: 'Utilisateur courant récupéré depuis le JWT' })
  @ApiUnauthorizedResponse({ description: "Token d'accès manquant ou invalide" })
  @UseGuards(JwtAuthGuard, AccountActiveGuard)
  @Get('me')
  me(@CurrentUser() user: CurrentUserInterface): CurrentUserInterface {
    return user;
  }
}
