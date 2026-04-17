import { Body, Controller, Post } from '@nestjs/common';
import { ApiBody, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateOrganizationLeadDto } from './dto/create-organization-lead.dto';
import {
  OrganizationLeadResponse,
  OrganizationsService,
} from './organizations.service';

@ApiTags('Organizations')
@Controller('public/leads')
export class OrganizationsPublicController {
  constructor(private readonly organizationsService: OrganizationsService) {}

  @ApiOperation({ summary: 'Capturer un lead organization (public)' })
  @ApiBody({ type: CreateOrganizationLeadDto })
  @ApiOkResponse({ description: 'Lead organization reçu' })
  @Post('organizations')
  createOrganizationLead(
    @Body() dto: CreateOrganizationLeadDto,
  ): Promise<OrganizationLeadResponse> {
    return this.organizationsService.createLead(dto);
  }
}
