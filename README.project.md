# OTP Authentication Service

A comprehensive OTP-based authentication and user management service built with NestJS, featuring JWT tokens, rate limiting, Redis caching, and PostgreSQL database.

## Features

- **OTP Authentication**: Secure phone number-based registration and login
- **Rate Limiting**: Maximum 3 OTP requests per phone number within 2 minutes
- **JWT Security**: Industry-standard token-based authentication
- **User Management**: Complete CRUD operations with advanced querying
- **Pagination & Search**: Efficient data retrieval with filtering capabilities
- **API Documentation**: Interactive Swagger/OpenAPI documentation
- **Containerized**: Full Docker and Docker Compose support
- **Redis Integration**: High-performance OTP storage and rate limiting
- **PostgreSQL**: Reliable and scalable user data persistence
- **Security Headers**: Helmet integration for enhanced security

##  Tech Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Backend Framework** | NestJS (TypeScript) | Scalable server-side application |
| **Database** | PostgreSQL | Primary data storage |
| **Cache** | Redis | OTP storage & rate limiting |
| **Authentication** | JWT | Secure token management |
| **ORM** | TypeORM | Database operations |
| **Documentation** | Swagger/OpenAPI | API documentation |
| **Containerization** | Docker & Docker Compose | Deployment & development |

##  Prerequisites

- **Node.js** 18.x or higher
- **Docker** 20.x or higher
- **Docker Compose** 2.x or higher
- **Git** for version control

##  Quick Start

### 1. Clone Repository
```bash
git clone <repository-url>
cd otp-service

### 2. Environment Setup
bash
# Copy environment template
cp .env.example .env

# Edit configuration (optional - default values work for development)
nano .env

### 3. Docker Deployment (Recommended)
bash
# Start all services
docker-compose up --build

# Run in background
docker-compose up -d --build

# View logs
docker-compose logs -f api

### 4. Local Development
bash
# Install dependencies
npm install

# Start supporting services
docker-compose up -d postgres redis

# Run application in development mode
npm run start:dev

##  Access Points

| Service | URL | Credentials |
|---------|-----|-------------|
| **Application** | http://localhost:3000/api/v1 | - |
| **API Documentation** | http://localhost:3000/api | admin:admin123 |
| **PostgreSQL** | localhost:5432 | postgres:password |
| **Redis** | localhost:6379 | - |

##  API Endpoints

###  Authentication

#### Send OTP
http
POST /api/v1/auth/send-otp
Content-Type: application/json

{
  "phoneNumber": "09123456789"
}

**Response:**
json
{
  "message": "OTP sent successfully",
  "expiresIn": 120
}

**Console Output:**

 OTP for 09123456789: 123456
 OTP expires in 2 minutes

#### Verify OTP & Login
http
POST /api/v1/auth/verify-otp
Content-Type: application/json

{
  "phoneNumber": "09123456789",
  "otp": "123456"
}

**Response:**
json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "phoneNumber": "09123456789",
    "registeredAt": "2025-08-13T10:30:00.000Z"
  },
  "isNewUser": true
}

###  User Management

#### Get User Profile
http
GET /api/v1/users/1
Authorization: Bearer <jwt-token>

#### List Users with Pagination
http
GET /api/v1/users?page=1&limit=10&search=0912
Authorization: Bearer <jwt-token>

**Response:**
json
{
  "data": [
    {
      "id": 1,
      "phoneNumber": "09123456789",
      "registeredAt": "2025-08-13T10:30:00.000Z"
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}

##  Configuration

### Environment Variables

env
# Application Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=password
DATABASE_NAME=otp_service

# Redis Configuration
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# API Documentation
SWAGGER_USER=admin
SWAGGER_PASSWORD=admin123

# Rate Limiting
OTP_MAX_ATTEMPTS=3
OTP_WINDOW_MINUTES=10
OTP_EXPIRY_MINUTES=2

##  Database Schema

### Users Table
sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    phoneNumber VARCHAR(11) UNIQUE NOT NULL,
    registeredAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_users_phone ON users(phoneNumber);
CREATE INDEX idx_users_registered ON users(registeredAt);

### Redis Schema

# OTP Storage
Key: otp:{phoneNumber}
Value: {otp_code}
TTL: 120 seconds (2 minutes)

# Rate Limiting
Key: rate_limit:{phoneNumber}
Value: {attempt_count}
TTL: 600 seconds (10 minutes)

## Project Architecture


src/
├── auth/                    # Authentication module
│   ├── auth.controller.ts   # OTP endpoints
│   ├── auth.service.ts      # Business logic
│   ├── auth.module.ts       # Module configuration
│   └── dto/                 # Data transfer objects
├── users/                   # User management module
│   ├── users.controller.ts  # User endpoints
│   ├── users.service.ts     # User operations
│   ├── users.module.ts      # Module configuration
│   └── dto/                 # User DTOs
├── redis/                   # Redis service
│   └── redis.service.ts     # Cache operations
├── common/                  # Shared utilities
│   ├── guards/              # Authentication guards
│   ├── decorators/          # Custom decorators
│   └── pipes/               # Validation pipes
├── config/                  # Configuration
│   └── database.config.ts   # DB configuration
└── main.ts                  # Application bootstrap

##  Database Choice Justification

### PostgreSQL Selection Rationale

####  **Advantages:**
- **ACID Compliance**: Ensures data consistency for critical user information
- **Reliability**: Battle-tested in production environments
- **Advanced Features**: JSON support, full-text search, complex queries
- **Scalability**: Excellent performance with proper indexing and optimization
- **Community**: Large ecosystem and extensive documentation
- **TypeORM Integration**: Seamless ORM support with decorators and migrations

####  **vs MongoDB:**
- Structured user data benefits from relational constraints
- ACID transactions ensure data integrity
- Better performance for simple queries

####  **vs MySQL:**
- Better JSON support and advanced data types
- Superior performance for concurrent operations
- More robust constraint handling

### Redis Selection Rationale

####  **Advantages:**
- **Speed**: Sub-millisecond latency for OTP operations
- **TTL Support**: Built-in expiration perfect for temporary data
- **Atomic Operations**: Thread-safe counters for rate limiting
- **Memory Efficiency**: Optimized data structures
- **Persistence Options**: Configurable durability levels

## Testing

bash
# Unit Tests
npm run test

# End-to-End Tests
npm run test:e2e

# Test Coverage Report
npm run test:cov

# Watch Mode (Development)
npm run test:watch

## Docker Commands

bash
# Development
docker-compose up --build              # Build and start all services
docker-compose up -d                   # Run in background
docker-compose logs -f api             # Follow API logs
docker-compose exec api npm run test   # Run tests in container

# Production
docker-compose -f docker-compose.prod.yml up --build

# Cleanup
docker-compose down                    # Stop services
docker-compose down -v                 # Stop and remove volumes
docker system prune                    # Clean unused Docker resources

##  Security Features

- ** Helmet**: Security headers protection
- ** Rate Limiting**: Prevents OTP abuse
- ** JWT Validation**: Secure token verification
- ** Input Validation**: DTO-based request validation
- ** CORS**: Controlled cross-origin access
- ** Environment Variables**: Sensitive data protection
- ** Basic Auth**: Swagger documentation protection

## Performance Optimizations

- **Database Indexing**: Optimized queries on phone numbers
- **Redis Caching**: Fast OTP retrieval and rate limiting
- **Connection Pooling**: Efficient database connections
- **Compression**: Response compression middleware
- **Validation Pipes**: Early request validation

## Production Deployment

### 1. Security Checklist
bash
# Change default credentials
JWT_SECRET=<strong-random-key>
SWAGGER_PASSWORD=<secure-password>

# Enable HTTPS
HTTPS_ENABLED=true

# Set production environment
NODE_ENV=production

### 2. Performance Tuning
bash
# Database optimization
DATABASE_MAX_CONNECTIONS=50

# Redis optimization
REDIS_MAX_MEMORY=256mb

# Application optimization
WORKERS=4

### 3. Monitoring Setup
- Health check endpoints
- Application logging
- Performance metrics
- Error tracking

## Development Scripts

bash
# Development
npm run start:dev           # Watch mode
npm run start:debug         # Debug mode

# Building
npm run build               # Compile TypeScript
npm run start:prod          # Production mode

# Database
npm run migration:generate  # Generate migrations
npm run migration:run       # Apply migrations
npm run migration:revert    # Rollback migrations

##  API Usage Examples

### Complete Authentication Flow

bash
# 1. Request OTP
curl -X POST http://localhost:3000/api/v1/auth/send-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "09123456789"}'

# Console will show: OTP for 09123456789: 123456

# 2. Verify OTP and get JWT
TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "09123456789", "otp": "123456"}' \
  | jq -r '.access_token')

# 3. Access protected endpoints
curl -X GET http://localhost:3000/api/v1/users/1 \
  -H "Authorization: Bearer $TOKEN"

# 4. List users with pagination
curl -X GET "http://localhost:3000/api/v1/users?page=1&limit=5&search=0912" \
  -H "Authorization: Bearer $TOKEN"

## Troubleshooting

### Common Issues

#### Database Connection Failed
bash
# Check if PostgreSQL is running
docker-compose ps postgres

# View database logs
docker-compose logs postgres

# Reset database
docker-compose down -v
docker-compose up postgres -d

#### Redis Connection Issues
bash
# Check Redis status
docker-compose exec redis redis-cli ping

# Clear Redis data
docker-compose exec redis redis-cli FLUSHALL

#### OTP Not Working
bash
# Check console logs for OTP
docker-compose logs -f api | grep OTP

# Verify Redis OTP storage
docker-compose exec redis redis-cli KEYS "otp:*"

##  License

This project is proprietary software developed for OTP authentication requirements.

---

## Support & Maintenance

For technical support, feature requests, or bug reports, please contact the development team.

**Development Team**: sadafpj  
**Project Version**: 1.0.0  
**Last Updated**: August 2025


