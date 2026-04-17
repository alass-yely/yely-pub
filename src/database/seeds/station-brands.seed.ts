import { StationBrand } from '../../modules/station-brands/entities/station-brand.entity';
import { DataSource } from 'typeorm';

type StationBrandSeed = {
  name: string;
  code: string;
  cashbackRatePerLiter: string;
  isActive: boolean;
};

const STATION_BRANDS_SEED: StationBrandSeed[] = [
  {
    name: 'TOTAL',
    code: 'TOTAL',
    cashbackRatePerLiter: '10.00',
    isActive: true,
  },
  {
    name: 'SHELL',
    code: 'SHELL',
    cashbackRatePerLiter: '8.00',
    isActive: true,
  },
  {
    name: 'PETROCI',
    code: 'PETROCI',
    cashbackRatePerLiter: '7.00',
    isActive: true,
  },
];

export const seedStationBrands = async (
  dataSource: DataSource,
): Promise<void> => {
  const stationBrandRepository = dataSource.getRepository(StationBrand);

  for (const seedBrand of STATION_BRANDS_SEED) {
    const existingBrand = await stationBrandRepository.findOne({
      where: { code: seedBrand.code },
    });

    if (!existingBrand) {
      const brand = stationBrandRepository.create(seedBrand);
      await stationBrandRepository.save(brand);
      continue;
    }

    existingBrand.name = seedBrand.name;
    existingBrand.cashbackRatePerLiter = seedBrand.cashbackRatePerLiter;
    existingBrand.isActive = seedBrand.isActive;

    await stationBrandRepository.save(existingBrand);
  }
};
