
import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { UserResponseDto } from '../../users/dto/user-response.dto';

export const GetUserByIdResponses = () => applyDecorators(
  ApiResponse({ 
    status: 200, 
    description: 'User found',
    type: UserResponseDto
  }),
  ApiResponse({ 
    status: 404, 
    description: 'User not found',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 404 },
        message: { type: 'string', example: 'User not found' },
        error: { type: 'string', example: 'Not Found' }
      }
    }
  }),
  ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token'
  })
);

export const GetUsersResponses = () => applyDecorators(
  ApiResponse({ 
    status: 200, 
    description: 'Users retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/UserResponseDto' }
        },
        total: { type: 'number', example: 50 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
        totalPages: { type: 'number', example: 5 }
      }
    }
  }),
  ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid query parameters',
    schema: {
      type: 'object',
      properties: {
        statusCode: { type: 'number', example: 400 },
        message: { 
          type: 'array',
          items: { type: 'string' },
          example: ['page must be a positive number', 'limit must be between 1 and 100']
        },
        error: { type: 'string', example: 'Bad Request' }
      }
    }
  }),
  ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing JWT token'
  })
);
