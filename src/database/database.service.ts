// src/database/database.service.ts
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseService.name);

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit() {
    if (process.env.NODE_ENV === 'development') {
      await this.createDatabaseIfNotExists();
    }
  }

  async createDatabaseIfNotExists(): Promise<void> {
    const dbConfig = {
      host: this.configService.get('DATABASE_HOST') || this.configService.get('database.host'),
      port: parseInt(this.configService.get('DATABASE_PORT') || this.configService.get('database.port') || '5432', 10),
      user: this.configService.get('POSTGRES_USER') || this.configService.get('DATABASE_USER') || this.configService.get('database.username'),
      password: this.configService.get('POSTGRES_PASSWORD') || this.configService.get('DATABASE_PASSWORD') || this.configService.get('database.password'),
    };

    const targetDatabase = this.configService.get('POSTGRES_DB') || this.configService.get('DATABASE_NAME') || this.configService.get('database.database') || 'otp_service';

    const client = new Client({
      ...dbConfig,
      database: 'postgres', 
    });

    try {
      await client.connect();
      this.logger.log('🔌 Connected to PostgreSQL server');

      const result = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [targetDatabase]);

      if (result.rows.length === 0) {
        await client.query(`CREATE DATABASE "${targetDatabase}"`);
        this.logger.log(`Database "${targetDatabase}" created successfully`);
      } else {
        this.logger.log(`Database "${targetDatabase}" already exists`);
      }
    } catch (error) {
      this.logger.error('Database creation failed:', error?.message ?? error);
      throw error;
    } finally {
      await client.end();
    }
  }
}
