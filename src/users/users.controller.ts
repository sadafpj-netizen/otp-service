import { Controller, Get, Param, Query, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';
import { GetUsersDto } from './dto/get-users.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';
import { 
  GetUserByIdResponses, 
  GetUsersResponses 
} from '../common/decorators/users-responses.decorator';
import { 
  UserIdParam, 
  UsersQueryParams 
} from '../common/decorators/users-params.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(AccessTokenGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get(':id')
  @ApiOperation({ 
    summary: 'Get user by ID',
    description: 'Retrieves detailed information about a specific user by their ID.'
  })
  @UserIdParam()
  @GetUserByIdResponses()
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<UserResponseDto> {
    return this.usersService.findById(id);
  }

  @Get()
  @ApiOperation({ 
    summary: 'Get all users with pagination and search',
    description: 'Retrieves a paginated list of users with optional search functionality by phone number.'
  })
  @UsersQueryParams()
  @GetUsersResponses()
  async findAll(@Query() getUsersDto: GetUsersDto): Promise<PaginatedResponseDto<UserResponseDto>> {
    return this.usersService.findAll(getUsersDto);
  }
}
