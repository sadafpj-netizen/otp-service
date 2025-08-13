
import { applyDecorators } from '@nestjs/common';
import { ApiParam, ApiQuery } from '@nestjs/swagger';

export const UserIdParam = () => applyDecorators(
  ApiParam({ 
    name: 'id', 
    description: 'User ID', 
    type: 'number',
    example: 1 
  })
);

export const UsersQueryParams = () => applyDecorators(
  ApiQuery({ 
    name: 'page', 
    required: false, 
    type: 'number', 
    description: 'Page number (default: 1)',
    example: 1 
  }),
  ApiQuery({ 
    name: 'limit', 
    required: false, 
    type: 'number', 
    description: 'Items per page (default: 10, max: 100)',
    example: 10 
  }),
  ApiQuery({ 
    name: 'search', 
    required: false, 
    type: 'string', 
    description: 'Search by phone number (partial match)',
    example: '0912' 
  })
);
