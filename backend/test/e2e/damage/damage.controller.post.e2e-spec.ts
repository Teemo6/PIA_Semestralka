import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, HttpStatus, VersioningType, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../../src/app.module';
import { mockUserApiReturnDto, mockUserAuthLogin } from '../../mock/mock.repository.user';
import { DamageState } from '@damage/damage.entity';

describe('DamageController - reportDamage (e2e)', (): void => {
  let app: INestApplication;
  let insuredToken: string;
  let investigatorToken: string;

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
    investigatorToken = (await request(app.getHttpServer()).post('/v1/auth/login').send(mockUserAuthLogin[2])).body.access_token;
  });

  // Any for testing ValidationPipe
  const createDamageDto: any = {
    impairedId: mockUserApiReturnDto[1].id,
    timestamp: new Date('2024-10-12T12:45:00.000Z'),
    location: 'Point(49.746316 13.370865)',
    description: 'TEST ENTRY',
  };

  it('happy day', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .post('/v1/damages')
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(createDamageDto)
      .expect(HttpStatus.CREATED);

    expect(response.body).toHaveProperty('id');
    expect(response.body).toHaveProperty('state');
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body).toHaveProperty('location');
    expect(response.body).toHaveProperty('description');

    expect(response.body.state).toEqual(DamageState.STARTED);
    expect(response.body.timestamp).toEqual('2024-10-12T12:45:00.000Z');
    expect(response.body.location).toEqual('Point(49.746316 13.370865)');
    expect(response.body.description).toEqual(createDamageDto.description);
  });

  it('missing impairedId in CreateDamageDto', async (): Promise<void> => {
    const invalid: any = {
      timestamp: new Date('2024-10-12T12:45:00Z'),
      location: 'Point(49.746316 13.370865)',
      description: 'The car was rear-ended by another vehicle.',
    };

    await request(app.getHttpServer())
      .post('/v1/damages')
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(invalid)
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('missing timestamp in CreateDamageDto', async (): Promise<void> => {
    const invalid: any = {
      impairedId: mockUserApiReturnDto[1].id,
      location: 'Point(49.746316 13.370865)',
      description: 'The car was rear-ended by another vehicle.',
    };

    await request(app.getHttpServer())
      .post('/v1/damages')
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(invalid)
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('missing location in CreateDamageDto', async (): Promise<void> => {
    const invalid: any = {
      impairedId: mockUserApiReturnDto[1].id,
      timestamp: new Date('2024-10-12T12:45:00Z'),
      description: 'The car was rear-ended by another vehicle.',
    };

    await request(app.getHttpServer())
      .post('/v1/damages')
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(invalid)
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('missing description in CreateDamageDto', async (): Promise<void> => {
    const invalid: any = {
      impairedId: mockUserApiReturnDto[1].id,
      timestamp: new Date('2024-10-12T12:45:00Z'),
      location: 'Point(49.746316 13.370865)',
    };

    await request(app.getHttpServer())
      .post('/v1/damages')
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(invalid)
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('user is not authorized', async (): Promise<void> => {
    await request(app.getHttpServer()).post('/v1/damages').send(createDamageDto).expect(HttpStatus.UNAUTHORIZED);
  });

  it('user is an investigator', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .post('/v1/damages')
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send(createDamageDto)
      .expect(HttpStatus.FORBIDDEN);

    expect(response.body.message).toBe('Investigator cannot be responsible for the damage');
  });

  it('impairedId not found', async (): Promise<void> => {
    const wrongId: any = {
      impairedId: 'e9a29eaf-b35c-4a89-b70b-05f6be2ff064',
      timestamp: new Date('2024-10-12T12:45:00.000Z'),
      location: 'Point(49.746316 13.370865)',
      description: 'The car was rear-ended by another vehicle.',
    };

    const response = await request(app.getHttpServer())
      .post('/v1/damages')
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(wrongId)
      .expect(HttpStatus.NOT_FOUND);

    expect(response.body.message).toBe('Impaired not found');
  });

  it('impaired is same as insured', async (): Promise<void> => {
    const wrongId: any = {
      impairedId: mockUserApiReturnDto[0].id,
      timestamp: new Date('2024-10-12T12:45:00.000Z'),
      location: 'Point(49.746316 13.370865)',
      description: 'The car was rear-ended by another vehicle.',
    };

    const response = await request(app.getHttpServer())
      .post('/v1/damages')
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(wrongId)
      .expect(HttpStatus.BAD_REQUEST);

    expect(response.body.message).toBe('Cannot report damage as both insured and impaired');
  });

  afterAll(async (): Promise<void> => {
    await app.close();
  });
});
