import * as argon2 from 'argon2';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AccountStatus } from '../../src/common/enums/account-status.enum';
import { KycStatus } from '../../src/common/enums/kyc-status.enum';
import { UserRole } from '../../src/common/enums/user-role.enum';
import { Organization } from '../../src/modules/organizations/entities/organization.entity';
import { StationBrand } from '../../src/modules/station-brands/entities/station-brand.entity';
import { Station } from '../../src/modules/stations/entities/station.entity';
import { User } from '../../src/modules/users/entities/user.entity';

export const uniqueText = (prefix: string): string =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const uniquePhone = (): string =>
  `0${Date.now().toString().slice(-9)}${Math.floor(Math.random() * 10)}`;

export const createActiveUser = async (
  dataSource: DataSource,
  role: UserRole,
  pin = '1234',
): Promise<User> => {
  const usersRepository = dataSource.getRepository(User);

  const user = usersRepository.create({
    phone: uniquePhone(),
    pinHash: await argon2.hash(pin),
    firstName: `${role}-FN`,
    lastName: `${role}-LN`,
    role,
    status: AccountStatus.ACTIVE,
    isPhoneVerified: true,
    qrCodeToken: role === UserRole.DRIVER ? uniqueText('DRVQR') : null,
    referralCode: role === UserRole.DRIVER ? uniqueText('DRVREF') : null,
    isTestAccount: false,
  });

  return usersRepository.save(user);
};

export const loginAndGetAccessToken = async (
  app: INestApplication,
  phone: string,
  pin: string,
): Promise<string> => {
  const response = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ phone, pin });

  expect([200, 201]).toContain(response.status);
  expect(response.body.accessToken).toBeDefined();

  return response.body.accessToken as string;
};

export const createActiveStationBrand = async (
  dataSource: DataSource,
): Promise<StationBrand> => {
  const repository = dataSource.getRepository(StationBrand);

  const brand = repository.create({
    name: uniqueText('Brand'),
    code: uniqueText('BR').toUpperCase(),
    cashbackRatePerLiter: '12.5000',
    isActive: true,
  });

  return repository.save(brand);
};

export const createActiveStation = async (
  dataSource: DataSource,
  ownerId: string,
  brandId: string,
): Promise<Station> => {
  const repository = dataSource.getRepository(Station);

  const station = repository.create({
    name: uniqueText('Station'),
    stationCode: uniqueText('ST').toUpperCase(),
    ownerId,
    brandId,
    status: AccountStatus.ACTIVE,
    kycStatus: KycStatus.NOT_SUBMITTED,
  });

  return repository.save(station);
};

export const createActiveOrganization = async (
  dataSource: DataSource,
  ownerId: string,
): Promise<Organization> => {
  const repository = dataSource.getRepository(Organization);

  const organization = repository.create({
    name: uniqueText('Org'),
    affiliationCode: uniqueText('AFF').toUpperCase(),
    ownerId,
    status: AccountStatus.ACTIVE,
    kycStatus: KycStatus.NOT_SUBMITTED,
  });

  return repository.save(organization);
};
