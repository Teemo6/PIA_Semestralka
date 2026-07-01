import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder, OpenAPIObject } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import * as bodyParser from 'body-parser';

async function bootstrap(): Promise<void> {
  // App setup
  const app: NestExpressApplication = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: new Logger(),
  });

  // Parse both application/json and application/x-www-form-urlencoded
  app.use(bodyParser.json());
  app.use(bodyParser.urlencoded({ extended: true }));

  // SSO setup
  app.enableCors({
    origin: process.env.FRONTEND_URI,
  });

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

  // Swagger setup
  const config: Omit<OpenAPIObject, 'paths'> = new DocumentBuilder()
    .setTitle('Insurance company')
    .setDescription('Insurance company API description')
    .setVersion('1.0')
    .build();
  const documentFactory: () => OpenAPIObject = (): OpenAPIObject => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('', app, documentFactory, {
    jsonDocumentUrl: 'api/json',
  });

  // Listen on port
  await app.listen(parseInt(process.env.BACKEND_PORT as string));
}

bootstrap();
