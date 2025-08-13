

import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';


export const SendOtpResponses = () => applyDecorators(
  ApiResponse({
    status: 200,
    description: 'OTP sent successfully',
    schema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          example: 'OTP sent successfully'
        }
      }
    }
  }),
  ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid phone number or rate limit exceeded',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { 
          type: 'string', 
          example: 'Too many OTP requests. Please try again in 8 minutes.' 
        },
        error: { type: 'string', example: 'Bad Request' }
      }
    }
  }),
  ApiResponse({
    status: 429,
    description: 'Too Many Requests - Rate limit exceeded'
  })
);

export const VerifyOtpResponses = () => applyDecorators(
  ApiResponse({
    status: 200,
    description: 'OTP verified successfully',
    schema: {
      type: 'object',
      properties: {
        access_token: {
          type: 'string',
          example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
        },
        user: {
          type: 'object',
          properties: {
            id: { type: 'number', example: 1 },
            phoneNumber: { type: 'string', example: '09123456789' },
            registeredAt: { 
              type: 'string', 
              format: 'date-time',
              example: '2025-08-12T10:30:00.000Z' 
            }
          }
        }
      }
    }
  }),
  ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or expired OTP',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 401 },
        message: { type: 'string', example: 'Invalid or expired OTP' },
        error: { type: 'string', example: 'Unauthorized' }
      }
    }
  })
);

export const GetProfileResponses = () => applyDecorators(
  ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'number', example: 1 },
        phoneNumber: { type: 'string', example: '09123456789' },
        registeredAt: { 
          type: 'string', 
          format: 'date-time',
          example: '2025-08-12T10:30:00.000Z' 
        }
      }
    }
  }),
  ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token'
  })
);

export const RefreshTokenResponses = () => applyDecorators(
  ApiResponse({
    status: 200,
    description: 'Token refreshed successfully',
    schema: {
      type: 'object',
      properties: {
        access_token: {
          type: 'string',
          example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
        }
      }
    }
  }),
  ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid JWT token'
  })
);

export const UnauthorizedResponse = () => ApiResponse({
  status: 401,
  description: 'Unauthorized',
  schema: {
    type: 'object',
    properties: {
      statusCode: { type: 'number', example: 401 },
      message: { type: 'string', example: 'Unauthorized' },
      error: { type: 'string', example: 'Unauthorized' }
    }
  }
});

export const BadRequestResponse = () => ApiResponse({
  status: 400,
  description: 'Bad Request',
  schema: {
    type: 'object',
    properties: {
      statusCode: { type: 'number', example: 400 },
      message: { 
        oneOf: [
          { type: 'string', example: 'Validation failed' },
          { 
            type: 'array', 
            items: { type: 'string' },
            example: ['phoneNumber must be a valid Iranian mobile number']
          }
        ]
      },
      error: { type: 'string', example: 'Bad Request' }
    }
  }
});

export const NotFoundResponse = () => ApiResponse({
  status: 404,
  description: 'Not Found',
  schema: {
    type: 'object',
    properties: {
      statusCode: { type: 'number', example: 404 },
      message: { type: 'string', example: 'Resource not found' },
      error: { type: 'string', example: 'Not Found' }
    }
  }
});
