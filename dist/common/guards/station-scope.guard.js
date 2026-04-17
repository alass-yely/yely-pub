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
exports.StationScopeGuard = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_role_enum_1 = require("../enums/user-role.enum");
const station_staff_assignment_entity_1 = require("../../modules/stations/entities/station-staff-assignment.entity");
const station_entity_1 = require("../../modules/stations/entities/station.entity");
let StationScopeGuard = class StationScopeGuard {
    stationsRepository;
    stationAssignmentsRepository;
    constructor(stationsRepository, stationAssignmentsRepository) {
        this.stationsRepository = stationsRepository;
        this.stationAssignmentsRepository = stationAssignmentsRepository;
    }
    async canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const user = request.user;
        if (!user) {
            return true;
        }
        if (user.role === user_role_enum_1.UserRole.YELY_ADMIN) {
            return true;
        }
        const stationId = this.resolveStationId(request.params);
        if (!stationId) {
            throw new common_1.ForbiddenException('Station scope parameter is missing');
        }
        const station = await this.stationsRepository.findOne({
            where: { id: stationId },
        });
        if (!station) {
            throw new common_1.NotFoundException('Station not found');
        }
        if (user.role === user_role_enum_1.UserRole.STATION_OWNER) {
            if (station.ownerId === user.id) {
                return true;
            }
            throw new common_1.ForbiddenException('Out of station scope');
        }
        if ([user_role_enum_1.UserRole.STATION_MANAGER, user_role_enum_1.UserRole.CASHIER].includes(user.role)) {
            const assignment = await this.stationAssignmentsRepository.findOne({
                where: {
                    userId: user.id,
                    stationId,
                    isActive: true,
                },
            });
            if (assignment) {
                return true;
            }
            throw new common_1.ForbiddenException('Out of station scope');
        }
        throw new common_1.ForbiddenException('Role is not allowed for station scope');
    }
    resolveStationId(params) {
        if (!params) {
            return null;
        }
        return params.stationId ?? params.id ?? null;
    }
};
exports.StationScopeGuard = StationScopeGuard;
exports.StationScopeGuard = StationScopeGuard = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(station_entity_1.Station)),
    __param(1, (0, typeorm_1.InjectRepository)(station_staff_assignment_entity_1.StationStaffAssignment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], StationScopeGuard);
//# sourceMappingURL=station-scope.guard.js.map