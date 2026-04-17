import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { FuelType } from '../src/common/enums/fuel-type.enum';
import { UserRole } from '../src/common/enums/user-role.enum';
import { CashbackEntry } from '../src/modules/cashback/entities/cashback-entry.entity';
import { DriverOrganizationMembership } from '../src/modules/organizations/entities/driver-organization-membership.entity';
import { Organization } from '../src/modules/organizations/entities/organization.entity';
import { Transaction } from '../src/modules/transactions/entities/transaction.entity';
import { closeE2eApp, createE2eApp } from './helpers/e2e-app.helper';
import { clearDatabase } from './helpers/e2e-db.helper';
import {
  createActiveOrganization,
  createActiveStation,
  createActiveStationBrand,
  createActiveUser,
  loginAndGetAccessToken,
  uniquePhone,
} from './helpers/e2e-factories.helper';

describe('Critical Flows (e2e)', () => {
  jest.setTimeout(30000);

  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    const context = await createE2eApp();
    app = context.app;
    dataSource = context.dataSource;
  });

  beforeEach(async () => {
    await clearDatabase(dataSource);
  });

  afterAll(async () => {
    await closeE2eApp(app);
  });

  it('1) registers a driver account successfully', async () => {
    const payload = {
      firstName: 'Driver',
      lastName: 'One',
      phone: uniquePhone(),
      pin: '1234',
    };

    const response = await request(app.getHttpServer())
      .post('/auth/drivers/register')
      .send(payload);

    expect([200, 201]).toContain(response.status);
    expect(response.body.accessToken).toBeDefined();
    expect(response.body.refreshToken).toBeDefined();
    expect(response.body.user.role).toBe(UserRole.DRIVER);
    expect(response.body.user.qrCodeToken).toBeTruthy();
    expect(response.body.user.referralCode).toBeTruthy();
  });

  it('2) rejects duplicate phone registration', async () => {
    const phone = uniquePhone();

    await request(app.getHttpServer()).post('/auth/drivers/register').send({
      firstName: 'Driver',
      lastName: 'One',
      phone,
      pin: '1234',
    });

    const duplicateResponse = await request(app.getHttpServer())
      .post('/auth/drivers/register')
      .send({
        firstName: 'Driver',
        lastName: 'Two',
        phone,
        pin: '1234',
      });

    expect(duplicateResponse.status).toBe(409);
  });

  it('3) logs in with valid phone and pin', async () => {
    const phone = uniquePhone();
    const pin = '1234';

    await request(app.getHttpServer()).post('/auth/drivers/register').send({
      firstName: 'Driver',
      lastName: 'One',
      phone,
      pin,
    });

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ phone, pin });

    expect([200, 201]).toContain(response.status);
    expect(response.body.accessToken).toBeDefined();
    expect(response.body.refreshToken).toBeDefined();
    expect(response.body.user.id).toBeDefined();
  });

  it('4) rejects login with invalid pin', async () => {
    const phone = uniquePhone();

    await request(app.getHttpServer()).post('/auth/drivers/register').send({
      firstName: 'Driver',
      lastName: 'One',
      phone,
      pin: '1234',
    });

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ phone, pin: '9999' });

    expect(response.status).toBe(401);
  });

  it('5) returns current user on GET /auth/me with bearer token', async () => {
    const phone = uniquePhone();
    const pin = '1234';

    const registerResponse = await request(app.getHttpServer())
      .post('/auth/drivers/register')
      .send({
        firstName: 'Driver',
        lastName: 'One',
        phone,
        pin,
      });

    const accessToken = registerResponse.body.accessToken as string;

    const response = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(registerResponse.body.user.id);
    expect(response.body.phone).toBe(phone);
    expect(response.body.role).toBe(UserRole.DRIVER);
  });

  it('6) resolves driver by qrCodeToken (cashier token)', async () => {
    const driverResponse = await request(app.getHttpServer())
      .post('/auth/drivers/register')
      .send({
        firstName: 'Driver',
        lastName: 'One',
        phone: uniquePhone(),
        pin: '1234',
      });

    const driverId = driverResponse.body.user.id as string;
    const driverQrCodeToken = driverResponse.body.user.qrCodeToken as string;

    const cashier = await createActiveUser(dataSource, UserRole.CASHIER, '1234');
    const cashierAccessToken = await loginAndGetAccessToken(
      app,
      cashier.phone,
      '1234',
    );

    const response = await request(app.getHttpServer())
      .get(`/drivers/resolve-by-qr/${driverQrCodeToken}`)
      .set('Authorization', `Bearer ${cashierAccessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(driverId);
    expect(response.body.qrCodeToken).toBe(driverQrCodeToken);
  });

  it('7) rotates QR token and invalidates previous token', async () => {
    const driverPhone = uniquePhone();
    const pin = '1234';

    const registerResponse = await request(app.getHttpServer())
      .post('/auth/drivers/register')
      .send({
        firstName: 'Driver',
        lastName: 'One',
        phone: driverPhone,
        pin,
      });

    const driverAccessToken = registerResponse.body.accessToken as string;
    const oldToken = registerResponse.body.user.qrCodeToken as string;

    const cashier = await createActiveUser(dataSource, UserRole.CASHIER, pin);
    const cashierAccessToken = await loginAndGetAccessToken(
      app,
      cashier.phone,
      pin,
    );

    const getQrResponse = await request(app.getHttpServer())
      .get('/drivers/me/qr')
      .set('Authorization', `Bearer ${driverAccessToken}`);

    expect(getQrResponse.status).toBe(200);
    expect(getQrResponse.body.qrCodeToken).toBe(oldToken);

    const rotateResponse = await request(app.getHttpServer())
      .post('/drivers/me/qr/rotate')
      .set('Authorization', `Bearer ${driverAccessToken}`);

    expect([200, 201]).toContain(rotateResponse.status);
    expect(rotateResponse.body.qrCodeToken).toBeDefined();
    expect(rotateResponse.body.qrCodeToken).not.toBe(oldToken);

    await request(app.getHttpServer())
      .get(`/drivers/resolve-by-qr/${oldToken}`)
      .set('Authorization', `Bearer ${cashierAccessToken}`)
      .expect(404);
  });

  it('8) creates confirmed transaction with driverId', async () => {
    const driverResponse = await request(app.getHttpServer())
      .post('/auth/drivers/register')
      .send({
        firstName: 'Driver',
        lastName: 'One',
        phone: uniquePhone(),
        pin: '1234',
      });

    const driverId = driverResponse.body.user.id as string;
    const stationOwner = await createActiveUser(
      dataSource,
      UserRole.STATION_OWNER,
      '1234',
    );
    const stationBrand = await createActiveStationBrand(dataSource);
    const station = await createActiveStation(
      dataSource,
      stationOwner.id,
      stationBrand.id,
    );
    const cashier = await createActiveUser(dataSource, UserRole.CASHIER, '1234');
    const cashierAccessToken = await loginAndGetAccessToken(
      app,
      cashier.phone,
      '1234',
    );

    const response = await request(app.getHttpServer())
      .post('/transactions')
      .set('Authorization', `Bearer ${cashierAccessToken}`)
      .send({
        driverId,
        stationId: station.id,
        liters: 25.5,
        amount: 40000,
        fuelType: FuelType.DIESEL,
        pumpPhotoUrl: '/uploads/pump-driver-id.jpg',
      });

    expect([200, 201]).toContain(response.status);
    expect(response.body.status).toBe('CONFIRMED');
    expect(response.body.cashbackRatePerLiter).toBeTruthy();
    expect(response.body.cashbackAmount).toBeTruthy();
    expect(response.body.driver.id).toBe(driverId);
  });

  it('9) creates confirmed transaction with driverQrCodeToken', async () => {
    const driverResponse = await request(app.getHttpServer())
      .post('/auth/drivers/register')
      .send({
        firstName: 'Driver',
        lastName: 'One',
        phone: uniquePhone(),
        pin: '1234',
      });

    const driverId = driverResponse.body.user.id as string;
    const driverQrCodeToken = driverResponse.body.user.qrCodeToken as string;
    const stationOwner = await createActiveUser(
      dataSource,
      UserRole.STATION_OWNER,
      '1234',
    );
    const stationBrand = await createActiveStationBrand(dataSource);
    const station = await createActiveStation(
      dataSource,
      stationOwner.id,
      stationBrand.id,
    );
    const cashier = await createActiveUser(dataSource, UserRole.CASHIER, '1234');
    const cashierAccessToken = await loginAndGetAccessToken(
      app,
      cashier.phone,
      '1234',
    );

    const response = await request(app.getHttpServer())
      .post('/transactions')
      .set('Authorization', `Bearer ${cashierAccessToken}`)
      .send({
        driverQrCodeToken,
        stationId: station.id,
        liters: 12,
        amount: 18000,
        fuelType: FuelType.GASOLINE,
        pumpPhotoUrl: '/uploads/pump-driver-qr.jpg',
      });

    expect([200, 201]).toContain(response.status);
    expect(response.body.status).toBe('CONFIRMED');
    expect(response.body.driver.id).toBe(driverId);
  });

  it('10) creates cashback entry from confirmed transaction', async () => {
    const driverResponse = await request(app.getHttpServer())
      .post('/auth/drivers/register')
      .send({
        firstName: 'Driver',
        lastName: 'One',
        phone: uniquePhone(),
        pin: '1234',
      });

    const driverId = driverResponse.body.user.id as string;
    const stationOwner = await createActiveUser(
      dataSource,
      UserRole.STATION_OWNER,
      '1234',
    );
    const stationBrand = await createActiveStationBrand(dataSource);
    const station = await createActiveStation(
      dataSource,
      stationOwner.id,
      stationBrand.id,
    );
    const cashier = await createActiveUser(dataSource, UserRole.CASHIER, '1234');
    const cashierAccessToken = await loginAndGetAccessToken(
      app,
      cashier.phone,
      '1234',
    );
    const admin = await createActiveUser(dataSource, UserRole.YELY_ADMIN, '1234');
    const adminAccessToken = await loginAndGetAccessToken(app, admin.phone, '1234');

    const transactionResponse = await request(app.getHttpServer())
      .post('/transactions')
      .set('Authorization', `Bearer ${cashierAccessToken}`)
      .send({
        driverId,
        stationId: station.id,
        liters: 10,
        amount: 15000,
        fuelType: FuelType.DIESEL,
        pumpPhotoUrl: '/uploads/pump-cashback.jpg',
      });

    expect([200, 201]).toContain(transactionResponse.status);
    const transactionId = transactionResponse.body.id as string;

    const cashbackResponse = await request(app.getHttpServer())
      .post('/cashback/entries')
      .set('Authorization', `Bearer ${adminAccessToken}`)
      .send({ transactionId });

    expect([200, 201]).toContain(cashbackResponse.status);
    expect(cashbackResponse.body.transactionId).toBe(transactionId);
    expect(cashbackResponse.body.rate).toBe(
      transactionResponse.body.cashbackRatePerLiter,
    );
    expect(cashbackResponse.body.amount).toBe(transactionResponse.body.cashbackAmount);
    expect(cashbackResponse.body.stationBrand.id).toBe(stationBrand.id);
  });

  it('11) blocks duplicate cashback entry creation for same transaction', async () => {
    const driverResponse = await request(app.getHttpServer())
      .post('/auth/drivers/register')
      .send({
        firstName: 'Driver',
        lastName: 'One',
        phone: uniquePhone(),
        pin: '1234',
      });

    const driverId = driverResponse.body.user.id as string;
    const stationOwner = await createActiveUser(
      dataSource,
      UserRole.STATION_OWNER,
      '1234',
    );
    const stationBrand = await createActiveStationBrand(dataSource);
    const station = await createActiveStation(
      dataSource,
      stationOwner.id,
      stationBrand.id,
    );
    const cashier = await createActiveUser(dataSource, UserRole.CASHIER, '1234');
    const cashierAccessToken = await loginAndGetAccessToken(
      app,
      cashier.phone,
      '1234',
    );
    const admin = await createActiveUser(dataSource, UserRole.YELY_ADMIN, '1234');
    const adminAccessToken = await loginAndGetAccessToken(app, admin.phone, '1234');

    const transactionResponse = await request(app.getHttpServer())
      .post('/transactions')
      .set('Authorization', `Bearer ${cashierAccessToken}`)
      .send({
        driverId,
        stationId: station.id,
        liters: 15,
        amount: 22000,
        fuelType: FuelType.DIESEL,
        pumpPhotoUrl: '/uploads/pump-cashback-duplicate.jpg',
      });

    const transactionId = transactionResponse.body.id as string;

    await request(app.getHttpServer())
      .post('/cashback/entries')
      .set('Authorization', `Bearer ${adminAccessToken}`)
      .send({ transactionId })
      .expect(201);

    const duplicateResponse = await request(app.getHttpServer())
      .post('/cashback/entries')
      .set('Authorization', `Bearer ${adminAccessToken}`)
      .send({ transactionId });

    expect(duplicateResponse.status).toBe(409);

    const repository = dataSource.getRepository(CashbackEntry);
    const entries = await repository.find({ where: { transactionId } });
    expect(entries.length).toBe(1);
  });

  it('12) applies organization affiliation code for active driver', async () => {
    const driverResponse = await request(app.getHttpServer())
      .post('/auth/drivers/register')
      .send({
        firstName: 'Driver',
        lastName: 'One',
        phone: uniquePhone(),
        pin: '1234',
      });

    const driverId = driverResponse.body.user.id as string;
    const driverAccessToken = driverResponse.body.accessToken as string;
    const organizationOwner = await createActiveUser(
      dataSource,
      UserRole.ORG_OWNER,
      '1234',
    );
    const organization = await createActiveOrganization(
      dataSource,
      organizationOwner.id,
    );

    const response = await request(app.getHttpServer())
      .post('/network/affiliations/apply')
      .set('Authorization', `Bearer ${driverAccessToken}`)
      .send({ affiliationCode: organization.affiliationCode });

    expect([200, 201]).toContain(response.status);
    expect(response.body.organization.id).toBe(organization.id);
    expect(response.body.networkLink.status).toBe('ACTIVE');

    const membershipsRepository = dataSource.getRepository(
      DriverOrganizationMembership,
    );
    const membership = await membershipsRepository.findOne({
      where: { driverId, organizationId: organization.id, isActive: true },
    });
    expect(membership).toBeTruthy();
  });

  it('13) gets current active affiliation for driver', async () => {
    const driverResponse = await request(app.getHttpServer())
      .post('/auth/drivers/register')
      .send({
        firstName: 'Driver',
        lastName: 'One',
        phone: uniquePhone(),
        pin: '1234',
      });

    const driverId = driverResponse.body.user.id as string;
    const driverAccessToken = driverResponse.body.accessToken as string;
    const organizationOwner = await createActiveUser(
      dataSource,
      UserRole.ORG_OWNER,
      '1234',
    );
    const organization = await createActiveOrganization(
      dataSource,
      organizationOwner.id,
    );

    await request(app.getHttpServer())
      .post('/network/affiliations/apply')
      .set('Authorization', `Bearer ${driverAccessToken}`)
      .send({ affiliationCode: organization.affiliationCode })
      .expect(201);

    const response = await request(app.getHttpServer())
      .get('/drivers/me/affiliation')
      .set('Authorization', `Bearer ${driverAccessToken}`);

    expect(response.status).toBe(200);
    expect(response.body.organization.id).toBe(organization.id);
    expect(response.body.membership.driverId).toBe(driverId);

    const organizationsRepository = dataSource.getRepository(Organization);
    const savedOrganization = await organizationsRepository.findOne({
      where: { id: organization.id },
    });
    expect(savedOrganization).toBeTruthy();
  });

  it('keeps /auth/me protected without token', async () => {
    await request(app.getHttpServer()).get('/auth/me').expect(401);
  });

  it('stores transaction from driverQrCodeToken with coherent driver', async () => {
    const driverResponse = await request(app.getHttpServer())
      .post('/auth/drivers/register')
      .send({
        firstName: 'Driver',
        lastName: 'One',
        phone: uniquePhone(),
        pin: '1234',
      });

    const driverId = driverResponse.body.user.id as string;
    const driverQrCodeToken = driverResponse.body.user.qrCodeToken as string;
    const stationOwner = await createActiveUser(
      dataSource,
      UserRole.STATION_OWNER,
      '1234',
    );
    const stationBrand = await createActiveStationBrand(dataSource);
    const station = await createActiveStation(
      dataSource,
      stationOwner.id,
      stationBrand.id,
    );
    const cashier = await createActiveUser(dataSource, UserRole.CASHIER, '1234');
    const cashierAccessToken = await loginAndGetAccessToken(
      app,
      cashier.phone,
      '1234',
    );

    const response = await request(app.getHttpServer())
      .post('/transactions')
      .set('Authorization', `Bearer ${cashierAccessToken}`)
      .send({
        driverQrCodeToken,
        stationId: station.id,
        liters: 18,
        amount: 26000,
        fuelType: FuelType.DIESEL,
        pumpPhotoUrl: '/uploads/pump-driver-coherent.jpg',
      });

    expect([200, 201]).toContain(response.status);
    expect(response.body.driver.id).toBe(driverId);

    const transactionsRepository = dataSource.getRepository(Transaction);
    const transaction = await transactionsRepository.findOne({
      where: { id: response.body.id as string },
    });
    expect(transaction?.driverId).toBe(driverId);
  });
});
