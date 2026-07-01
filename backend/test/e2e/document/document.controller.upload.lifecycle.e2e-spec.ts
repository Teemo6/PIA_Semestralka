import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, HttpStatus, VersioningType, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../../src/app.module';
import { mockUserApiReturnDto, mockUserAuthLogin } from '../../mock/mock.repository.user';
import { DamageState } from '@damage/damage.entity';
import { DocumentState } from '@document/document.entity';

describe('DocumentController - document upload lifecycle (e2e)', (): void => {
  let app: INestApplication;
  let insuredToken: string;
  let impairedToken: string;
  let investigatorToken: string;
  let newDamageId: string;
  let uploadInsuredDocumentDto: any;
  let uploadImpairedDocumentDto: any;
  let insuredDocumentId: string;
  let impairedDocumentId: string;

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

    // Prepare new damage
    const createDamageDto: any = {
      impairedId: mockUserApiReturnDto[1].id,
      timestamp: '2024-10-12T12:45:00.000Z',
      location: 'Point(49.746316 13.370865)',
      description: 'TEST DOCUMENTS',
    };

    // Create new damage and get its id
    const response = await request(app.getHttpServer())
      .post('/v1/damages')
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(createDamageDto)
      .expect(HttpStatus.CREATED);

    newDamageId = response.body.id;

    // Insured upload
    uploadInsuredDocumentDto = {
      description: 'INSURED UPLOAD',
      data: {
        type: 'Buffer',
        data: [85],
      },
    };

    // Impaired upload
    uploadImpairedDocumentDto = {
      description: 'IMPAIRED UPLOAD',
      data: {
        type: 'Buffer',
        data: [58],
      },
    };
  });

  it('setup require', async (): Promise<void> => {
    // Switch damage to processing
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.PROCESSING })
      .expect(HttpStatus.OK);

    // Require new document for insured
    const response1 = await request(app.getHttpServer())
      .post('/v1/documents')
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({
        damageId: newDamageId,
        belongsToImpaired: false,
      })
      .expect(HttpStatus.CREATED);
    insuredDocumentId = response1.body.id;

    // Require new document for impaired
    const response2 = await request(app.getHttpServer())
      .post('/v1/documents')
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({
        damageId: newDamageId,
        belongsToImpaired: true,
      })
      .expect(HttpStatus.CREATED);
    impairedDocumentId = response2.body.id;
  });

  it('upload invalid document UUID', async (): Promise<void> => {
    await request(app.getHttpServer())
      .put('/v1/documents/invalid$')
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(uploadInsuredDocumentDto)
      .expect(HttpStatus.NOT_FOUND);
  });

  it('upload invalid body', async (): Promise<void> => {
    await request(app.getHttpServer())
      .put(`/v1/documents/${insuredDocumentId}`)
      .set('Authorization', `Bearer ${insuredToken}`)
      .send({})
      .expect(HttpStatus.BAD_REQUEST);

    await request(app.getHttpServer())
      .put(`/v1/documents/${insuredDocumentId}`)
      .set('Authorization', `Bearer ${insuredToken}`)
      .send({
        description: 'should fail',
      })
      .expect(HttpStatus.BAD_REQUEST);

    await request(app.getHttpServer())
      .put(`/v1/documents/${insuredDocumentId}`)
      .set('Authorization', `Bearer ${insuredToken}`)
      .send({
        data: {
          type: 'Buffer',
          data: [85],
        },
      })
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('insured upload to impaired (and other way around)', async (): Promise<void> => {
    await request(app.getHttpServer())
      .put(`/v1/documents/${impairedDocumentId}`)
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(uploadInsuredDocumentDto)
      .expect(HttpStatus.FORBIDDEN);

    await request(app.getHttpServer())
      .put(`/v1/documents/${insuredDocumentId}`)
      .set('Authorization', `Bearer ${impairedToken}`)
      .send(uploadImpairedDocumentDto)
      .expect(HttpStatus.FORBIDDEN);
  });

  it('insured/impaired upload successful', async (): Promise<void> => {
    const response1 = await request(app.getHttpServer())
      .put(`/v1/documents/${insuredDocumentId}`)
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(uploadInsuredDocumentDto)
      .expect(HttpStatus.OK);

    expect(response1.body).toHaveProperty('id');
    expect(response1.body).toHaveProperty('timestamp');
    expect(response1.body).toHaveProperty('description');
    expect(response1.body).toHaveProperty('data');
    expect(response1.body).toHaveProperty('state');
    expect(response1.body).toHaveProperty('belongsToImpaired');

    expect(response1.body.state).toEqual(DocumentState.UPLOADED);
    expect(response1.body.description).toEqual(uploadInsuredDocumentDto.description);
    expect(response1.body.data).toEqual(uploadInsuredDocumentDto.data);

    const response2 = await request(app.getHttpServer())
      .put(`/v1/documents/${impairedDocumentId}`)
      .set('Authorization', `Bearer ${impairedToken}`)
      .send(uploadImpairedDocumentDto)
      .expect(HttpStatus.OK);

    expect(response2.body).toHaveProperty('id');
    expect(response2.body).toHaveProperty('timestamp');
    expect(response2.body).toHaveProperty('description');
    expect(response2.body).toHaveProperty('data');
    expect(response2.body).toHaveProperty('state');
    expect(response2.body).toHaveProperty('belongsToImpaired');

    expect(response2.body.state).toEqual(DocumentState.UPLOADED);
    expect(response2.body.description).toEqual(uploadImpairedDocumentDto.description);
    expect(response2.body.data).toEqual(uploadImpairedDocumentDto.data);
  });

  it('insured upload to uploaded', async (): Promise<void> => {
    await request(app.getHttpServer())
      .put(`/v1/documents/${insuredDocumentId}`)
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(uploadInsuredDocumentDto)
      .expect(HttpStatus.FORBIDDEN);
  });

  it('insured upload revoked', async (): Promise<void> => {
    // Revoke insured document
    const response1 = await request(app.getHttpServer())
      .patch(`/v1/documents/${insuredDocumentId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DocumentState.REVOKED })
      .expect(HttpStatus.OK);
    expect(response1.body).toHaveProperty('state');
    expect(response1.body.state).toEqual(DocumentState.REVOKED);

    // Upload to revoked document
    const anotherUpload: any = {
      description: 'ANOTHER INSURED UPLOAD',
      data: {
        type: 'Buffer',
        data: [11],
      },
    };

    const response2 = await request(app.getHttpServer())
      .put(`/v1/documents/${insuredDocumentId}`)
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(anotherUpload)
      .expect(HttpStatus.OK);

    expect(response2.body).toHaveProperty('id');
    expect(response2.body).toHaveProperty('timestamp');
    expect(response2.body).toHaveProperty('description');
    expect(response2.body).toHaveProperty('data');
    expect(response2.body).toHaveProperty('state');
    expect(response2.body).toHaveProperty('belongsToImpaired');

    expect(response2.body.state).toEqual(DocumentState.UPLOADED);
    expect(response2.body.description).toEqual(anotherUpload.description);
    expect(response2.body.data).toEqual(anotherUpload.data);
  });

  it('investigator try close damage with uploaded document', async (): Promise<void> => {
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.APPROVED })
      .expect(HttpStatus.FORBIDDEN);
  });

  it('accept insured/impaired uploaded documents', async (): Promise<void> => {
    // Accept insured document
    const response1 = await request(app.getHttpServer())
      .patch(`/v1/documents/${insuredDocumentId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DocumentState.APPROVED })
      .expect(HttpStatus.OK);
    expect(response1.body).toHaveProperty('state');
    expect(response1.body.state).toEqual(DocumentState.APPROVED);

    // Accept impaired docuemnt
    const response2 = await request(app.getHttpServer())
      .patch(`/v1/documents/${impairedDocumentId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DocumentState.APPROVED })
      .expect(HttpStatus.OK);
    expect(response2.body).toHaveProperty('state');
    expect(response2.body.state).toEqual(DocumentState.APPROVED);
  });

  it('insured upload again to accepted', async (): Promise<void> => {
    await request(app.getHttpServer())
      .patch(`/v1/documents/${insuredDocumentId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DocumentState.REVOKED })
      .expect(HttpStatus.FORBIDDEN);
  });

  it('investigator try close damage with all closed documents', async (): Promise<void> => {
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.APPROVED })
      .expect(HttpStatus.OK);
  });

  it('investigator try require new documents for closed damage', async (): Promise<void> => {
    await request(app.getHttpServer())
      .post('/v1/documents')
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({
        damageId: newDamageId,
        belongsToImpaired: false,
      })
      .expect(HttpStatus.FORBIDDEN);
  });

  afterAll(async (): Promise<void> => {
    await app.close();
  });
});
