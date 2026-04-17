"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaffController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const user_role_enum_1 = require("../../common/enums/user-role.enum");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const assign_organization_staff_dto_1 = require("./dto/assign-organization-staff.dto");
const assign_station_staff_dto_1 = require("./dto/assign-station-staff.dto");
const staff_service_1 = require("./staff.service");
let StaffController = class StaffController {
    staffService;
    constructor(staffService) {
        this.staffService = staffService;
    }
    listStationAssignments(stationId) {
        return this.staffService.listStationAssignments(stationId);
    }
    assignUserToStation(dto) {
        return this.staffService.assignUserToStation(dto);
    }
    activateStationAssignment(id) {
        return this.staffService.activateStationAssignment(id);
    }
    deactivateStationAssignment(id) {
        return this.staffService.deactivateStationAssignment(id);
    }
    listOrganizationAssignments(organizationId) {
        return this.staffService.listOrganizationAssignments(organizationId);
    }
    assignUserToOrganization(dto) {
        return this.staffService.assignUserToOrganization(dto);
    }
    activateOrganizationAssignment(id) {
        return this.staffService.activateOrganizationAssignment(id);
    }
    deactivateOrganizationAssignment(id) {
        return this.staffService.deactivateOrganizationAssignment(id);
    }
};
exports.StaffController = StaffController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: "Lister les affectations staff d'une station" }),
    (0, swagger_1.ApiQuery)({
        name: 'stationId',
        required: false,
        description: 'Filtrer les affectations par station',
        schema: { format: 'uuid' },
    }),
    (0, swagger_1.ApiOkResponse)({ description: 'Affectations station retournées' }),
    (0, common_1.Get)('stations/assignments'),
    __param(0, (0, common_1.Query)('stationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], StaffController.prototype, "listStationAssignments", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Affecter un utilisateur à une station' }),
    (0, swagger_1.ApiBody)({ type: assign_station_staff_dto_1.AssignStationStaffDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Affectation station créée ou réactivée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'User ou station introuvable' }),
    (0, swagger_1.ApiConflictResponse)({ description: 'Affectation déjà active' }),
    (0, common_1.Post)('stations/assignments'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [assign_station_staff_dto_1.AssignStationStaffDto]),
    __metadata("design:returntype", void 0)
], StaffController.prototype, "assignUserToStation", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Activer une affectation station' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: "Identifiant de l'affectation station", format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Affectation station activée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Affectation station introuvable' }),
    (0, common_1.Patch)('stations/assignments/:id/activate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], StaffController.prototype, "activateStationAssignment", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Désactiver une affectation station' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: "Identifiant de l'affectation station", format: 'uuid' }),
    (0, swagger_1.ApiOkResponse)({ description: 'Affectation station désactivée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Affectation station introuvable' }),
    (0, common_1.Patch)('stations/assignments/:id/deactivate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], StaffController.prototype, "deactivateStationAssignment", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: "Lister les affectations staff d'une organisation" }),
    (0, swagger_1.ApiQuery)({
        name: 'organizationId',
        required: false,
        description: 'Filtrer les affectations par organisation',
        schema: { format: 'uuid' },
    }),
    (0, swagger_1.ApiOkResponse)({ description: 'Affectations organisation retournées' }),
    (0, common_1.Get)('organizations/assignments'),
    __param(0, (0, common_1.Query)('organizationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], StaffController.prototype, "listOrganizationAssignments", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Affecter un utilisateur à une organisation' }),
    (0, swagger_1.ApiBody)({ type: assign_organization_staff_dto_1.AssignOrganizationStaffDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Affectation organisation créée ou réactivée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'User ou organisation introuvable' }),
    (0, swagger_1.ApiConflictResponse)({ description: 'Affectation déjà active' }),
    (0, common_1.Post)('organizations/assignments'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [assign_organization_staff_dto_1.AssignOrganizationStaffDto]),
    __metadata("design:returntype", void 0)
], StaffController.prototype, "assignUserToOrganization", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Activer une affectation organisation' }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: "Identifiant de l'affectation organisation",
        format: 'uuid',
    }),
    (0, swagger_1.ApiOkResponse)({ description: 'Affectation organisation activée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Affectation organisation introuvable' }),
    (0, common_1.Patch)('organizations/assignments/:id/activate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], StaffController.prototype, "activateOrganizationAssignment", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Désactiver une affectation organisation' }),
    (0, swagger_1.ApiParam)({
        name: 'id',
        description: "Identifiant de l'affectation organisation",
        format: 'uuid',
    }),
    (0, swagger_1.ApiOkResponse)({ description: 'Affectation organisation désactivée' }),
    (0, swagger_1.ApiNotFoundResponse)({ description: 'Affectation organisation introuvable' }),
    (0, common_1.Patch)('organizations/assignments/:id/deactivate'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], StaffController.prototype, "deactivateOrganizationAssignment", null);
exports.StaffController = StaffController = __decorate([
    (0, swagger_1.ApiTags)('Staff'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('staff'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(user_role_enum_1.UserRole.YELY_ADMIN),
    __metadata("design:paramtypes", [staff_service_1.StaffService])
], StaffController);
//# sourceMappingURL=staff.controller.js.map