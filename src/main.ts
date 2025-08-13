// src/main.ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import helmet from 'helmet';
const basicAuth = require('express-basic-auth');
import * as bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import { writeFileSync } from 'fs';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') ?? 3000;

  const globalPrefix = 'api/v1';
  app.setGlobalPrefix(globalPrefix);

  app.enableCors({
    origin: [
      'http://localhost:3000',
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    exposedHeaders: ['Authorization', 'Content-Type', 'Content-Disposition'],
    maxAge: 86400,
  });

  app.use(helmet());
  app.use(cookieParser());

  app.use(
    [`/${globalPrefix}`, '/api-json'],
    basicAuth({
      challenge: true,
      users: {
        [process.env.SWAGGER_USER || 'admin']:
          process.env.SWAGGER_PASSWORD || 'admin123',
      },
    }),
  );

  app.use(
    bodyParser.json({
      verify: (req: any, _res, buf) => {
        req.rawBody = buf;
      },
    }),
  );

  app.getHttpAdapter().getInstance().set('trust proxy', true);

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('OTP Authentication Service')
    .setDescription(`
      OTP-based authentication and user management service.
      ## Features:
      - OTP-based registration and login
      - Rate limiting (3 OTP requests per 2 minutes per phone)
      - JWT authentication
      - User management with pagination and search
    `)
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth',
    )
    .addTag('Authentication', 'OTP login/register endpoints')
    .addTag('Users', 'User management endpoints')
    .addApiKey(
      {
        type: 'apiKey',
        name: 'X-API-Key',
        in: 'header',
        description: 'API Key for accessing public endpoints',
      },
      'api-key',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);

  if (process.env.NODE_ENV === 'development') {
    const outputPath = join(__dirname, 'swagger-spec.json');
    writeFileSync(outputPath, JSON.stringify(document, null, 2), {
      encoding: 'utf8',
    });
    console.log(`Swagger JSON docs generated at ${outputPath}`);
  }

  SwaggerModule.setup('api', app, document, {
    customSiteTitle: 'OTP API Docs',
    swaggerOptions: {
      docExpansion: 'none',
      filter: true,
      showRequestDuration: true,
      persistAuthorization: true,
      displayOperationId: true,
    },
  });

  await app.listen(port);

  console.log(`Application is running on: http://localhost:${port}/${globalPrefix}`);
  console.log(`Swagger documentation: http://localhost:${port}/api`);
  console.log(`Ready to receive OTP requests!`);
}

bootstrap().catch((error) => {
  console.error('Error during application bootstrap:', error);
  process.exit(1);
});
