"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedStationBrands = void 0;
const station_brand_entity_1 = require("../../modules/station-brands/entities/station-brand.entity");
const STATION_BRANDS_SEED = [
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
const seedStationBrands = async (dataSource) => {
    const stationBrandRepository = dataSource.getRepository(station_brand_entity_1.StationBrand);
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
exports.seedStationBrands = seedStationBrands;
//# sourceMappingURL=station-brands.seed.js.map