import { DataSource } from 'typeorm';
import { User } from './src/users/entities/user.entity';
import * as dotenv from 'dotenv';

dotenv.config();

export default new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST ?? 'localhost',
  port: Number(process.env.DATABASE_PORT) || 5432,
  username: process.env.POSTGRES_USER ?? process.env.DATABASE_USER ?? 'postgres',
  password: process.env.POSTGRES_PASSWORD ?? process.env.DATABASE_PASSWORD ?? 'password',
  database: process.env.POSTGRES_DB ?? process.env.DATABASE_NAME ?? 'otp_service',
  entities: [User],
  migrations: ['src/migrations/*.ts'],
  migrationsTableName: 'migrations',
});
