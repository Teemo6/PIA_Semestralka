import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, HttpStatus, ValidationPipe, VersioningType } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../../src/app.module';
import { mockUserApiReturnDto, mockUserAuthLogin } from '../../mock/mock.repository.user';

describe('DamageController - updateDamage (e2e)', (): void => {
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
      timestamp: '2024-10-12T12:45:00.000Z',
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

  // Any for testing ValidationPipe
  const updateDamageDto: any = {
    timestamp: '2033-10-12T12:45:00.000Z',
    location: 'POINT(33.3333 33.3333)',
    description: 'UPDATED TEST ENTRY',
  };

  it('anonymous reject', async (): Promise<void> => {
    await request(app.getHttpServer()).put(`/v1/damages/${newDamageId}`).send(updateDamageDto).expect(HttpStatus.UNAUTHORIZED);
  });

  it('not related reject', async (): Promise<void> => {
    await request(app.getHttpServer())
      .put(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${notRelatedToken}`)
      .send(updateDamageDto)
      .expect(HttpStatus.FORBIDDEN);
  });

  it('impaired reject', async (): Promise<void> => {
    await request(app.getHttpServer())
      .put(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${impairedToken}`)
      .send(updateDamageDto)
      .expect(HttpStatus.FORBIDDEN);
  });

  it('insured update started, no body', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .put(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${insuredToken}`)
      .send({})
      .expect(HttpStatus.OK);

    expect(response.body).toMatchObject({
      id: newDamageId,
      state: 'STARTED',
      timestamp: '2024-10-12T12:45:00.000Z',
      location: 'POINT(49.746316 13.370865)',
      description: 'TEST ENTRY',
    });
  });

  it('insured update started, body', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .put(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(updateDamageDto)
      .expect(HttpStatus.OK);

    expect(response.body).toMatchObject({
      id: newDamageId,
      state: 'STARTED',
      timestamp: '2033-10-12T12:45:00.000Z',
      location: 'POINT(33.3333 33.3333)',
      description: 'UPDATED TEST ENTRY',
    });
  });

  it('investigator update started (did not switch to processing)', async (): Promise<void> => {
    await request(app.getHttpServer())
      .put(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send(updateDamageDto)
      .expect(HttpStatus.FORBIDDEN);
  });

  it('investigator switch to processing', async (): Promise<void> => {
    const response1 = await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: 'PROCESSING' })
      .expect(HttpStatus.OK);

    expect(response1.body).toMatchObject({
      id: newDamageId,
      state: 'PROCESSING',
      timestamp: '2033-10-12T12:45:00.000Z',
      location: 'POINT(33.3333 33.3333)',
      description: 'UPDATED TEST ENTRY',
    });
  });

  it('insured update processing', async (): Promise<void> => {
    await request(app.getHttpServer())
      .put(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${insuredToken}`)
      .send({})
      .expect(HttpStatus.FORBIDDEN);
  });

  it('investigator update processing', async (): Promise<void> => {
    const response2 = await request(app.getHttpServer())
      .put(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({
        ...updateDamageDto,
        description: 'INVESTIGATOR TEST ENTRY',
      })
      .expect(HttpStatus.OK);

    expect(response2.body).toMatchObject({
      id: newDamageId,
      state: 'PROCESSING',
      timestamp: '2033-10-12T12:45:00.000Z',
      location: 'POINT(33.3333 33.3333)',
      description: 'INVESTIGATOR TEST ENTRY',
    });
  });

  it('investigator switch to approved', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: 'APPROVED' })
      .expect(HttpStatus.OK);

    expect(response.body).toMatchObject({
      id: newDamageId,
      state: 'APPROVED',
      timestamp: '2033-10-12T12:45:00.000Z',
      location: 'POINT(33.3333 33.3333)',
      description: 'INVESTIGATOR TEST ENTRY',
    });
  });

  it('investigator update approved', async (): Promise<void> => {
    await request(app.getHttpServer())
      .put(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send(updateDamageDto)
      .expect(HttpStatus.FORBIDDEN);
  });

  it('insured update approved', async (): Promise<void> => {
    await request(app.getHttpServer())
      .put(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(updateDamageDto)
      .expect(HttpStatus.FORBIDDEN);
  });

  afterAll(async (): Promise<void> => {
    await app.close();
  });
});
