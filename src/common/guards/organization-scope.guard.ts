import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserRole } from '../enums/user-role.enum';
import type { CurrentUser } from '../interfaces/current-user.interface';
import { OrganizationStaffAssignment } from '../../modules/organizations/entities/organization-staff-assignment.entity';
import { Organization } from '../../modules/organizations/entities/organization.entity';

@Injectable()
export class OrganizationScopeGuard implements CanActivate {
  constructor(
    @InjectRepository(Organization)
    private readonly organizationsRepository: Repository<Organization>,
    @InjectRepository(OrganizationStaffAssignment)
    private readonly organizationAssignmentsRepository: Repository<OrganizationStaffAssignment>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      user?: CurrentUser;
      params?: Record<string, string | undefined>;
    }>();
    const user = request.user;

    if (!user) {
      return true;
    }

    if (user.role === UserRole.YELY_ADMIN) {
      return true;
    }

    const organizationId = this.resolveOrganizationId(request.params);
    if (!organizationId) {
      throw new ForbiddenException('Organization scope parameter is missing');
    }

    const organization = await this.organizationsRepository.findOne({
      where: { id: organizationId },
    });
    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    if (user.role === UserRole.ORG_OWNER) {
      if (organization.ownerId === user.id) {
        return true;
      }

      throw new ForbiddenException('Out of organization scope');
    }

    if (user.role === UserRole.ORG_MANAGER) {
      const assignment = await this.organizationAssignmentsRepository.findOne({
        where: {
          userId: user.id,
          organizationId,
          isActive: true,
        },
      });

      if (assignment) {
        return true;
      }

      throw new ForbiddenException('Out of organization scope');
    }

    throw new ForbiddenException('Role is not allowed for organization scope');
  }

  private resolveOrganizationId(
    params?: Record<string, string | undefined>,
  ): string | null {
    if (!params) {
      return null;
    }

    return params.organizationId ?? params.id ?? null;
  }
}
