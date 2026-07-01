import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, HttpStatus, ValidationPipe, VersioningType } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../../src/app.module';
import { mockUserApiReturnDto, mockUserAuthLogin } from '../../mock/mock.repository.user';
import { DamageState } from '@damage/damage.entity';
import { DocumentState } from '@document/document.entity';

describe('DamageController - updateInvestigatorState (e2e)', (): void => {
  let app: INestApplication;
  let insuredToken: string;
  let investigatorToken: string;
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
    investigatorToken = (await request(app.getHttpServer()).post('/v1/auth/login').send(mockUserAuthLogin[2])).body.access_token;

    // Prepare new damage
    const createDamageDto: any = {
      impairedId: mockUserApiReturnDto[1].id,
      timestamp: '2024-10-12T12:45:00.000Z',
      location: 'Point(49.746316 13.370865)',
      description: 'TEST ENTRY PATCH',
    };

    // Create new damage and get its id
    const response = await request(app.getHttpServer())
      .post('/v1/damages')
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(createDamageDto)
      .expect(HttpStatus.CREATED);

    newDamageId = response.body.id;
  });

  it('anonymous reject', async (): Promise<void> => {
    await request(app.getHttpServer()).patch(`/v1/damages/${newDamageId}`).send({ state: DamageState.PROCESSING }).expect(HttpStatus.UNAUTHORIZED);
  });

  it('non-investigator reject', async (): Promise<void> => {
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${insuredToken}`)
      .send({ state: DamageState.PROCESSING })
      .expect(HttpStatus.FORBIDDEN);
  });

  it('investigator invalid damage UUID', async (): Promise<void> => {
    await request(app.getHttpServer())
      .patch(`/v1/damages/invalid`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.STARTED })
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('investigator empty body', async (): Promise<void> => {
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({})
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('investigator any -> started', async (): Promise<void> => {
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.STARTED })
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('investigator started -> approved/rejected', async (): Promise<void> => {
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.APPROVED })
      .expect(HttpStatus.FORBIDDEN);
  });

  it('investigator started -> processing', async (): Promise<void> => {
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.PROCESSING })
      .expect(HttpStatus.OK);
  });

  it('investigator processing -> processing', async (): Promise<void> => {
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.PROCESSING })
      .expect(HttpStatus.FORBIDDEN);
  });

  it('investigator processing -> approved/rejected', async (): Promise<void> => {
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.APPROVED })
      .expect(HttpStatus.OK);
  });

  it('investigator approved/rejected -> processing', async (): Promise<void> => {
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.PROCESSING })
      .expect(HttpStatus.FORBIDDEN);
  });

  it('investigator approved -> rejected', async (): Promise<void> => {
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.REJECTED })
      .expect(HttpStatus.FORBIDDEN);
  });

  it('close damage with attached document', async (): Promise<void> => {
    // Insured create new damage
    const createDamageDto: any = {
      impairedId: mockUserApiReturnDto[1].id,
      timestamp: '2024-10-12T12:45:00.000Z',
      location: 'Point(49.746316 13.370865)',
      description: 'TEST ENTRY PATCH DOCUMENT',
    };

    const response1 = await request(app.getHttpServer())
      .post('/v1/damages')
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(createDamageDto)
      .expect(HttpStatus.CREATED);
    newDamageId = response1.body.id;

    // Investigator switch to processing
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.PROCESSING })
      .expect(HttpStatus.OK);

    // Investigator request document
    const requireDocumentDto: any = {
      damageId: newDamageId,
      belongsToImpaired: false,
      description: 'TEST ENTRY PATCH DOCUMENT',
    };

    const response2 = await request(app.getHttpServer())
      .post(`/v1/documents`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send(requireDocumentDto)
      .expect(HttpStatus.CREATED);
    const newDocumentId: string = response2.body.id;

    // Investigator try to close damage with opened document
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.APPROVED })
      .expect(HttpStatus.FORBIDDEN);

    // Insured upload document
    await request(app.getHttpServer())
      .put(`/v1/documents/${newDocumentId}`)
      .set('Authorization', `Bearer ${insuredToken}`)
      .send({
        description: 'Insured updated this document.',
        data: {
          type: 'Buffer',
          data: [85],
        },
      })
      .expect(HttpStatus.OK);

    // Investigator accept document
    await request(app.getHttpServer())
      .patch(`/v1/documents/${newDocumentId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DocumentState.APPROVED })
      .expect(HttpStatus.OK);

    // Investigator accept damage
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.APPROVED })
      .expect(HttpStatus.OK);
  });

  afterAll(async (): Promise<void> => {
    await app.close();
  });
});
