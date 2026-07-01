import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, HttpStatus, ValidationPipe, VersioningType } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../../src/app.module';
import { mockUserApiReturnDto, mockUserAuthLogin } from '../../mock/mock.repository.user';

describe('DamageController - findOne (e2e)', (): void => {
  let app: INestApplication;
  let insuredToken: string;
  let impairedToken: string;
  let investigatorToken: string;
  let notRelatedToken: string;
  let newDamageId: string;

  beforeAll(async (): Promise<void> => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // DTO validation
    app.useGlobalPipes(
      new ValidationPipe({
        disableErrorMessages: true,
      }),
    );

    // API versioning
    app.enableVersioning({
      type: VersioningType.URI,
    });

    await app.init();

    // Get auth tokens
    insuredToken = (await request(app.getHttpServer()).post('/v1/auth/login').send(mockUserAuthLogin[0])).body.access_token;
    impairedToken = (await request(app.getHttpServer()).post('/v1/auth/login').send(mockUserAuthLogin[1])).body.access_token;
    investigatorToken = (await request(app.getHttpServer()).post('/v1/auth/login').send(mockUserAuthLogin[2])).body.access_token;
    notRelatedToken = (await request(app.getHttpServer()).post('/v1/auth/login').send(mockUserAuthLogin[3])).body.access_token;

    // Prepare new damage
    const createDamageDto: any = {
      impairedId: mockUserApiReturnDto[1].id,
      timestamp: new Date('2024-10-12T12:45:00.000Z'),
      location: 'Point(49.746316 13.370865)',
      description: 'TEST ENTRY',
    };

    // Create new damage and get its id
    const response = await request(app.getHttpServer())
      .post('/v1/damages')
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(createDamageDto)
      .expect(HttpStatus.CREATED);

    newDamageId = response.body.id;
  });

  it('anonymous get state', async (): Promise<void> => {
    const response = await request(app.getHttpServer()).get(`/v1/damages/${newDamageId}`).expect(HttpStatus.OK);

    expect(response.body).toMatchObject({
      id: newDamageId,
      state: 'STARTED',
    });
    expect(response.body);
  });

  it('not related get state', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .get(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${notRelatedToken}`)
      .expect(HttpStatus.OK);

    expect(response.body).toMatchObject({
      id: newDamageId,
      state: 'STARTED',
    });
  });

  it('insured get all info', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .get(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${insuredToken}`)
      .expect(HttpStatus.OK);

    expect(response.body).toMatchObject({
      id: newDamageId,
      state: 'STARTED',
      timestamp: '2024-10-12T12:45:00.000Z',
      location: 'POINT(49.746316 13.370865)',
      description: 'TEST ENTRY',
    });
  });

  it('impaired get all info', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .get(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${impairedToken}`)
      .expect(HttpStatus.OK);

    expect(response.body).toMatchObject({
      id: newDamageId,
      state: 'STARTED',
      timestamp: '2024-10-12T12:45:00.000Z',
      location: 'POINT(49.746316 13.370865)',
      description: 'TEST ENTRY',
    });
  });

  it('investigator get all info', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .get(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .expect(HttpStatus.OK);

    expect(response.body).toMatchObject({
      id: newDamageId,
      state: 'STARTED',
      timestamp: '2024-10-12T12:45:00.000Z',
      location: 'POINT(49.746316 13.370865)',
      description: 'TEST ENTRY',
    });
  });

  it('damage not found', async (): Promise<void> => {
    const response = await request(app.getHttpServer()).get('/v1/damages/aab2e3d4-5a6b-7c8d-9e0f-123456789abc').expect(HttpStatus.NOT_FOUND);
    expect(response.body.message).toBe('Damage not found');
  });

  it('damage invalid uuid', async (): Promise<void> => {
    const response = await request(app.getHttpServer()).get('/v1/damages/invalid').expect(HttpStatus.NOT_FOUND);
    expect(response.body.message).toBe('Damage invalid UUID');
  });

  afterAll(async (): Promise<void> => {
    await app.close();
  });
});
