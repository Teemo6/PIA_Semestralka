import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, HttpStatus, ValidationPipe, VersioningType } from '@nestjs/common';
import * as request from 'supertest';
import { DamageApiReturnStateDto } from '@damage/dto/damage.return.state.dto';
import { AppModule } from '../../../src/app.module';
import { DamageApiReturnDto } from '@damage/dto/damage.return.dto';
import { DamageState } from '@damage/damage.entity';
import { mockUserApiReturnDto, mockUserAuthLogin } from '../../mock/mock.repository.user';

describe('DamageController - findAll (e2e)', (): void => {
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

  it('anonymous show all damage states, no filter', async (): Promise<void> => {
    const response = await request(app.getHttpServer()).get('/v1/damages').expect(HttpStatus.OK);

    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.every((__damage: DamageApiReturnStateDto): void => {}));
  });

  it('anonymous show all damage states, filter resolved', async (): Promise<void> => {
    const response = await request(app.getHttpServer()).get('/v1/damages?filter=resolved').expect(HttpStatus.OK);

    expect(response.body).toBeInstanceOf(Array);
    expect(
      response.body.every((damage: DamageApiReturnStateDto): boolean => [DamageState.APPROVED, DamageState.REJECTED].includes(damage.state)),
    ).toBe(true);
  });

  it('anonymous show all damage states, filter unresolved', async (): Promise<void> => {
    const response = await request(app.getHttpServer()).get('/v1/damages?filter=unresolved').expect(HttpStatus.OK);

    expect(response.body).toBeInstanceOf(Array);
    expect(
      response.body.every((damage: DamageApiReturnStateDto): boolean => [DamageState.STARTED, DamageState.PROCESSING].includes(damage.state)),
    ).toBe(true);
  });

  it('authenticated show all their damages, no filter', async (): Promise<void> => {
    const response = await request(app.getHttpServer()).get('/v1/damages').set('Authorization', `Bearer ${insuredToken}`).expect(HttpStatus.OK);

    expect(response.body).toBeInstanceOf(Array);
    expect(
      response.body.every(
        (damage: DamageApiReturnDto): boolean => damage.insured.id == mockUserApiReturnDto[0].id || damage.impaired.id == mockUserApiReturnDto[0].id,
      ),
    ).toBe(true);
  });

  it('authenticated show all their damages, filter resolved', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .get('/v1/damages?filter=resolved')
      .set('Authorization', `Bearer ${insuredToken}`)
      .expect(HttpStatus.OK);

    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.every((damage: DamageApiReturnDto): boolean => [DamageState.APPROVED, DamageState.REJECTED].includes(damage.state))).toBe(
      true,
    );
    expect(
      response.body.every(
        (damage: DamageApiReturnDto): boolean => damage.insured.id == mockUserApiReturnDto[0].id || damage.impaired.id == mockUserApiReturnDto[0].id,
      ),
    ).toBe(true);
  });

  it('authenticated show all their damages, filter unresolved', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .get('/v1/damages?filter=unresolved')
      .set('Authorization', `Bearer ${insuredToken}`)
      .expect(HttpStatus.OK);

    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.every((damage: DamageApiReturnDto): boolean => [DamageState.STARTED, DamageState.PROCESSING].includes(damage.state))).toBe(
      true,
    );
    expect(
      response.body.every(
        (damage: DamageApiReturnDto): boolean => damage.insured.id == mockUserApiReturnDto[0].id || damage.impaired.id == mockUserApiReturnDto[0].id,
      ),
    ).toBe(true);
  });

  it('investigator show all damages, no filter', async (): Promise<void> => {
    const response = await request(app.getHttpServer()).get('/v1/damages').set('Authorization', `Bearer ${investigatorToken}`).expect(HttpStatus.OK);

    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.every((__damage: DamageApiReturnDto): void => {}));
  });

  it('investigator show all damages, filter resolved', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .get('/v1/damages?filter=resolved')
      .set('Authorization', `Bearer ${investigatorToken}`)
      .expect(HttpStatus.OK);

    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.every((damage: DamageApiReturnDto): boolean => [DamageState.APPROVED, DamageState.REJECTED].includes(damage.state))).toBe(
      true,
    );
  });

  it('investigator show all damages, filter unresolved', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .get('/v1/damages?filter=unresolved')
      .set('Authorization', `Bearer ${investigatorToken}`)
      .expect(HttpStatus.OK);

    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.every((damage: DamageApiReturnDto): boolean => [DamageState.STARTED, DamageState.PROCESSING].includes(damage.state))).toBe(
      true,
    );
  });

  it('invalid filter value', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .get('/v1/damages?filter=invalid')
      .set('Authorization', `Bearer ${investigatorToken}`)
      .expect(HttpStatus.NOT_FOUND);

    expect(response.body.message).toContain('Unknown filter');
  });

  afterAll(async (): Promise<void> => {
    await app.close();
  });
});
