"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StaffModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const account_active_guard_1 = require("../../common/guards/account-active.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const organization_entity_1 = require("../organizations/entities/organization.entity");
const organization_staff_assignment_entity_1 = require("../organizations/entities/organization-staff-assignment.entity");
const station_entity_1 = require("../stations/entities/station.entity");
const station_staff_assignment_entity_1 = require("../stations/entities/station-staff-assignment.entity");
const users_module_1 = require("../users/users.module");
const staff_controller_1 = require("./staff.controller");
const staff_service_1 = require("./staff.service");
let StaffModule = class StaffModule {
};
exports.StaffModule = StaffModule;
exports.StaffModule = StaffModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                station_staff_assignment_entity_1.StationStaffAssignment,
                organization_staff_assignment_entity_1.OrganizationStaffAssignment,
                station_entity_1.Station,
                organization_entity_1.Organization,
            ]),
            users_module_1.UsersModule,
        ],
        controllers: [staff_controller_1.StaffController],
        providers: [staff_service_1.StaffService, account_active_guard_1.AccountActiveGuard, roles_guard_1.RolesGuard],
        exports: [staff_service_1.StaffService],
    })
], StaffModule);
//# sourceMappingURL=staff.module.js.map