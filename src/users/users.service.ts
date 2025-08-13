
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository} from 'typeorm';
import { User } from './entities/user.entity';
import { GetUsersDto } from './dto/get-users.dto';
import { PaginatedResponseDto } from '../common/dto/paginated-response.dto';
import { UserResponseDto } from './dto/user-response.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findById(id: number): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({ where: { id } });
    
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      phoneNumber: user.phoneNumber,
      registeredAt: user.registeredAt,
    };
  }

async findAll(getUsersDto: GetUsersDto): Promise<PaginatedResponseDto<UserResponseDto>> {
  const { page = 1, limit = 10, search } = getUsersDto; 

  const skip = (page - 1) * limit;

  const queryBuilder = this.userRepository.createQueryBuilder('user');

  if (search) {
    queryBuilder.where('user.phoneNumber LIKE :search', {
      search: `%${search}%`,
    });
  }

  const [users, total] = await queryBuilder
    .skip(skip)
    .take(limit)
    .orderBy('user.registeredAt', 'DESC')
    .getManyAndCount();

  const data = users.map(user => ({
    id: user.id,
    phoneNumber: user.phoneNumber,
    registeredAt: user.registeredAt,
  }));

  return {
    data,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
 }
}
