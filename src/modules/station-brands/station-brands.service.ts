import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Not, Repository } from 'typeorm';
import { ListQueryDto } from '../../common/dto/list-query.dto';
import { PaginatedResponse } from '../../common/interfaces/paginated-response.interface';
import { toPaginatedResponse } from '../../common/utils/pagination.util';
import { CreateStationBrandDto } from './dto/create-station-brand.dto';
import { UpdateStationBrandDto } from './dto/update-station-brand.dto';
import { StationBrand } from './entities/station-brand.entity';

export type StationBrandResponse = {
  id: string;
  name: string;
  code: string;
  cashbackRatePerLiter: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class StationBrandsService {
  constructor(
    @InjectRepository(StationBrand)
    private readonly stationBrandsRepository: Repository<StationBrand>,
  ) {}

  async findAll(
    query: ListQueryDto,
  ): Promise<PaginatedResponse<StationBrandResponse>> {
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
      } else if (status === 'inactive') {
        qb.andWhere('brand.isActive = :isActive', { isActive: false });
      }
    }

    qb.skip((query.page - 1) * query.limit).take(query.limit);

    const [brands, totalItems] = await qb.getManyAndCount();
    const data = brands.map((brand) => this.toResponse(brand));

    return toPaginatedResponse(data, query.page, query.limit, totalItems);
  }

  async findById(id: string): Promise<StationBrandResponse> {
    const brand = await this.stationBrandsRepository.findOne({ where: { id } });

    if (!brand) {
      throw new NotFoundException('Station brand not found');
    }

    return this.toResponse(brand);
  }

  async create(dto: CreateStationBrandDto): Promise<StationBrandResponse> {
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

  async update(
    id: string,
    dto: UpdateStationBrandDto,
  ): Promise<StationBrandResponse> {
    const brand = await this.stationBrandsRepository.findOne({ where: { id } });

    if (!brand) {
      throw new NotFoundException('Station brand not found');
    }

    if (dto.name !== undefined || dto.code !== undefined) {
      await this.ensureUniqueNameAndCode(
        dto.name ?? brand.name,
        dto.code ?? brand.code,
        id,
      );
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

  async activate(id: string): Promise<StationBrandResponse> {
    return this.update(id, { isActive: true });
  }

  async deactivate(id: string): Promise<StationBrandResponse> {
    return this.update(id, { isActive: false });
  }

  private async ensureUniqueNameAndCode(
    name: string,
    code: string,
    exceptId?: string,
  ): Promise<void> {
    const nameWhere = this.buildUniqueWhere('name', name, exceptId);
    const existingByName = await this.stationBrandsRepository.findOne({
      where: nameWhere,
    });

    if (existingByName) {
      throw new ConflictException('Station brand name already exists');
    }

    const codeWhere = this.buildUniqueWhere('code', code, exceptId);
    const existingByCode = await this.stationBrandsRepository.findOne({
      where: codeWhere,
    });

    if (existingByCode) {
      throw new ConflictException('Station brand code already exists');
    }
  }

  private buildUniqueWhere(
    field: 'name' | 'code',
    value: string,
    exceptId?: string,
  ): FindOptionsWhere<StationBrand> {
    const where: FindOptionsWhere<StationBrand> = { [field]: value };

    if (exceptId) {
      where.id = Not(exceptId);
    }

    return where;
  }

  private toResponse(brand: StationBrand): StationBrandResponse {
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
}
