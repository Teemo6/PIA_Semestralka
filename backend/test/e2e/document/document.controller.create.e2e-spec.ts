import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, HttpStatus, VersioningType, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../../src/app.module';
import { mockUserApiReturnDto, mockUserAuthLogin } from '../../mock/mock.repository.user';
import { DamageState } from '@damage/damage.entity';
import { DocumentState } from '@document/document.entity';

describe('DocumentController - createRequest (e2e)', (): void => {
  let app: INestApplication;
  let insuredToken: string;
  let investigatorToken: string;
  let newDamageId: string;
  let requireDocumentDto: any;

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
      description: 'TEST DOCUMENTS',
    };

    // Create new damage and get its id
    const response = await request(app.getHttpServer())
      .post('/v1/damages')
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(createDamageDto)
      .expect(HttpStatus.CREATED);

    newDamageId = response.body.id;

    // Any for testing ValidationPipe
    requireDocumentDto = {
      damageId: newDamageId,
      belongsToImpaired: false,
      description: 'TEST DOCUMENT',
    };
  });

  it('non-investigator require', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .post('/v1/documents')
      .set('Authorization', `Bearer ${insuredToken}`)
      .send(requireDocumentDto)
      .expect(HttpStatus.FORBIDDEN);

    expect(response.body.message).toBe('Unauthorized to request documents');
  });

  it('require for STARTED damage', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .post('/v1/documents')
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send(requireDocumentDto)
      .expect(HttpStatus.FORBIDDEN);

    expect(response.body.message).toBe('Cannot require documents for damage that is not being processed');
  });

  it('switch to processing and require with valid DTO', async (): Promise<void> => {
    await request(app.getHttpServer())
      .patch(`/v1/damages/${newDamageId}`)
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({ state: DamageState.PROCESSING })
      .expect(HttpStatus.OK);

    const response = await request(app.getHttpServer())
      .post('/v1/documents')
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send(requireDocumentDto)
      .expect(HttpStatus.CREATED);

    expect(response.body).toHaveProperty('id');
    expect(response.body).toHaveProperty('timestamp');
    expect(response.body).toHaveProperty('description');
    expect(response.body).toHaveProperty('data');
    expect(response.body).toHaveProperty('state');
    expect(response.body).toHaveProperty('belongsToImpaired');

    expect(response.body.description).toEqual(requireDocumentDto.description);
    expect(response.body.state).toEqual(DocumentState.REQUESTED);
    expect(response.body.belongsToImpaired).toEqual(requireDocumentDto.belongsToImpaired);
  });

  it('require with missing damageId', async (): Promise<void> => {
    await request(app.getHttpServer())
      .post('/v1/documents')
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({
        belongsToImpaired: false,
        description: 'TEST DOCUMENT',
      })
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('require with missing affinity', async (): Promise<void> => {
    await request(app.getHttpServer())
      .post('/v1/documents')
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({
        damageId: newDamageId,
        description: 'TEST DOCUMENT',
      })
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('damage has invalid UUID', async (): Promise<void> => {
    const response = await request(app.getHttpServer())
      .post('/v1/documents')
      .set('Authorization', `Bearer ${investigatorToken}`)
      .send({
        ...requireDocumentDto,
        damageId: '4b1e1bc8-d6b5-4f6d-bc1f-6ed23553767e',
      })
      .expect(HttpStatus.NOT_FOUND);

    expect(response.body.message).toBe('Damage not found');
  });

  afterAll(async (): Promise<void> => {
    await app.close();
  });
});
