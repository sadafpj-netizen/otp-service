// src/database/database.module.ts
import { DynamicModule, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DatabaseService } from './database.service';
import { User } from '../users/entities/user.entity';

@Module({})
export class DatabaseModule {
  static forRootAsync(): DynamicModule {
    return {
      module: DatabaseModule,
      imports: [
        ConfigModule,
        TypeOrmModule.forRootAsync({
          imports: [ConfigModule],
          useFactory: async (configService: ConfigService) => {
            if (process.env.NODE_ENV === 'development') {
              const dbService = new DatabaseService(configService);
              await dbService.createDatabaseIfNotExists();
            }

            return {
              type: 'postgres',
              host: configService.get<string>('DATABASE_HOST') || configService.get<string>('database.host'),
              port: parseInt(configService.get<string>('DATABASE_PORT') || configService.get<string>('database.port') || '5432', 10),
              username: configService.get<string>('POSTGRES_USER') || configService.get<string>('DATABASE_USER') || configService.get<string>('database.username'),
              password: configService.get<string>('POSTGRES_PASSWORD') || configService.get<string>('DATABASE_PASSWORD') || configService.get<string>('database.password'),
              database: configService.get<string>('POSTGRES_DB') || configService.get<string>('DATABASE_NAME') || configService.get<string>('database.database'),
              entities: [User],
              migrations: ['dist/migrations/*.js'], 
              migrationsTableName: 'migrations_history', 
              migrationsRun: true, 
              synchronize: false, 
              logging: process.env.NODE_ENV === 'development',
              retryAttempts: 5,
              retryDelay: 3000,
            };
          },
          inject: [ConfigService],
        }),
      ],
      providers: [DatabaseService],
      exports: [TypeOrmModule, DatabaseService],
    };
  }
}
