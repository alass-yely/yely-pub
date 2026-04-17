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
exports.StationBrandsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const pagination_util_1 = require("../../common/utils/pagination.util");
const station_brand_entity_1 = require("./entities/station-brand.entity");
let StationBrandsService = class StationBrandsService {
    stationBrandsRepository;
    constructor(stationBrandsRepository) {
        this.stationBrandsRepository = stationBrandsRepository;
    }
    async findAll(query) {
        const qb = this.stationBrandsRepository
            .createQueryBuilder('brand')
            .orderBy('brand.name', 'ASC');
        if (query.q?.trim()) {
            qb.andWhere('(brand.name ILIKE :q OR brand.code ILIKE :q)', {
                q: `%${query.q.trim()}%`,
            });
        }
        if (query.status?.trim()) {
            const status = query.status.trim().toLowerCase();
            if (status === 'active') {
                qb.andWhere('brand.isActive = :isActive', { isActive: true });
            }
            else if (status === 'inactive') {
                qb.andWhere('brand.isActive = :isActive', { isActive: false });
            }
        }
        qb.skip((query.page - 1) * query.limit).take(query.limit);
        const [brands, totalItems] = await qb.getManyAndCount();
        const data = brands.map((brand) => this.toResponse(brand));
        return (0, pagination_util_1.toPaginatedResponse)(data, query.page, query.limit, totalItems);
    }
    async findById(id) {
        const brand = await this.stationBrandsRepository.findOne({ where: { id } });
        if (!brand) {
            throw new common_1.NotFoundException('Station brand not found');
        }
        return this.toResponse(brand);
    }
    async create(dto) {
        await this.ensureUniqueNameAndCode(dto.name, dto.code);
        const brand = this.stationBrandsRepository.create({
            name: dto.name,
            code: dto.code,
            cashbackRatePerLiter: dto.cashbackRatePerLiter,
            isActive: dto.isActive ?? true,
        });
        const savedBrand = await this.stationBrandsRepository.save(brand);
        return this.toResponse(savedBrand);
    }
    async update(id, dto) {
        const brand = await this.stationBrandsRepository.findOne({ where: { id } });
        if (!brand) {
            throw new common_1.NotFoundException('Station brand not found');
        }
        if (dto.name !== undefined || dto.code !== undefined) {
            await this.ensureUniqueNameAndCode(dto.name ?? brand.name, dto.code ?? brand.code, id);
        }
        if (dto.name !== undefined) {
            brand.name = dto.name;
        }
        if (dto.code !== undefined) {
            brand.code = dto.code;
        }
        if (dto.cashbackRatePerLiter !== undefined) {
            brand.cashbackRatePerLiter = dto.cashbackRatePerLiter;
        }
        if (dto.isActive !== undefined) {
            brand.isActive = dto.isActive;
        }
        const savedBrand = await this.stationBrandsRepository.save(brand);
        return this.toResponse(savedBrand);
    }
    async activate(id) {
        return this.update(id, { isActive: true });
    }
    async deactivate(id) {
        return this.update(id, { isActive: false });
    }
    async ensureUniqueNameAndCode(name, code, exceptId) {
        const nameWhere = this.buildUniqueWhere('name', name, exceptId);
        const existingByName = await this.stationBrandsRepository.findOne({
            where: nameWhere,
        });
        if (existingByName) {
            throw new common_1.ConflictException('Station brand name already exists');
        }
        const codeWhere = this.buildUniqueWhere('code', code, exceptId);
        const existingByCode = await this.stationBrandsRepository.findOne({
            where: codeWhere,
        });
        if (existingByCode) {
            throw new common_1.ConflictException('Station brand code already exists');
        }
    }
    buildUniqueWhere(field, value, exceptId) {
        const where = { [field]: value };
        if (exceptId) {
            where.id = (0, typeorm_2.Not)(exceptId);
        }
        return where;
    }
    toResponse(brand) {
        return {
            id: brand.id,
            name: brand.name,
            code: brand.code,
            cashbackRatePerLiter: brand.cashbackRatePerLiter,
            isActive: brand.isActive,
            createdAt: brand.createdAt,
            updatedAt: brand.updatedAt,
        };
    }
};
exports.StationBrandsService = StationBrandsService;
exports.StationBrandsService = StationBrandsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(station_brand_entity_1.StationBrand)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], StationBrandsService);
//# sourceMappingURL=station-brands.service.js.map