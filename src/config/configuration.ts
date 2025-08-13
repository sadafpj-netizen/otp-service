const getRequiredEnv = (key: string, defaultValue?: string): string => {
  const value = process.env[key] || defaultValue;
  if (!value) {
    throw new Error(`Environment variable ${key} is required`);
  }
  return value;
};

const getEnvNumber = (key: string, defaultValue: number): number => {
  const value = process.env[key];
  if (!value) return defaultValue;
  
  const parsed = parseInt(value, 10);
  if (isNaN(parsed)) {
    throw new Error(`Environment variable ${key} must be a valid number`);
  }
  
  return parsed;
};

export default () => ({
  port: getEnvNumber('PORT', 8001),
  database: {
    host: getRequiredEnv('DATABASE_HOST', 'localhost'),
    port: getEnvNumber('DATABASE_PORT', 5432),
    username: getRequiredEnv('DATABASE_USER', 'postgres'),
    password: getRequiredEnv('DATABASE_PASSWORD', 'password'),
    database: getRequiredEnv('DATABASE_NAME', 'otp_service'),
  },
  redis: {
    host: getRequiredEnv('REDIS_HOST', 'localhost'),
    port: getEnvNumber('REDIS_PORT', 6379),
  },
  jwt: {
    accessSecret: getRequiredEnv('JWT_ACCESS_SECRET', 'your-super-secret-jwt-key'),
    refreshSecret: getRequiredEnv('JWT_REFRESH_SECRET', 'your-refresh-secret-key'),
    expiresIn: getRequiredEnv('JWT_EXPIRES_IN', '7d'),
  },
});