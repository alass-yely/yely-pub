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
exports.OrganizationsPublicController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const create_organization_lead_dto_1 = require("./dto/create-organization-lead.dto");
const organizations_service_1 = require("./organizations.service");
let OrganizationsPublicController = class OrganizationsPublicController {
    organizationsService;
    constructor(organizationsService) {
        this.organizationsService = organizationsService;
    }
    createOrganizationLead(dto) {
        return this.organizationsService.createLead(dto);
    }
};
exports.OrganizationsPublicController = OrganizationsPublicController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: 'Capturer un lead organization (public)' }),
    (0, swagger_1.ApiBody)({ type: create_organization_lead_dto_1.CreateOrganizationLeadDto }),
    (0, swagger_1.ApiOkResponse)({ description: 'Lead organization reçu' }),
    (0, common_1.Post)('organizations'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_organization_lead_dto_1.CreateOrganizationLeadDto]),
    __metadata("design:returntype", Promise)
], OrganizationsPublicController.prototype, "createOrganizationLead", null);
exports.OrganizationsPublicController = OrganizationsPublicController = __decorate([
    (0, swagger_1.ApiTags)('Organizations'),
    (0, common_1.Controller)('public/leads'),
    __metadata("design:paramtypes", [organizations_service_1.OrganizationsService])
], OrganizationsPublicController);
//# sourceMappingURL=organizations-public.controller.js.map