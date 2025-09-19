import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcryptjs';
import { CreateUserDto } from './dto/create-user.dto';

export interface UpdateUserDto {
  email: string;
  username: string;
  password: string;
  role?: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  // Tạo user mới
  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.usersRepository.create(createUserDto);
    return await this.usersRepository.save(user);
  }

  // Lấy tất cả user
  async findAll(): Promise<User[]> {
    return this.usersRepository.find({
      select: ['id', 'email', 'username', 'role', 'createdAt', 'updatedAt'],
    });
  }

  // Lấy user theo id
  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      select: ['id', 'email', 'username', 'role', 'createdAt', 'updatedAt'],
    });
    if (!user) {
      throw new Error('Tài khoản không tồn tại');
    }
    return user;
  }

  // Lấy user theo email
  async findByEmail(email: string): Promise<User | null> {
    return await this.usersRepository.findOne({
      where: { email },
    });
  }

  //async updateRefreshToken(id: number, refreshToken: string | null): Promise<void> {
  // Cập nhật refresh token
  async updateRefreshToken(
    id: number,
    refreshToken: string | null,
  ): Promise<void> {
    if (refreshToken) {
      const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
      await this.usersRepository.update(id, { refreshToken: hashedRefreshToken });
    } else {
      // Nếu refreshToken là null, set thành null trong database
      await this.usersRepository.update(id, { refreshToken: null });
    }
  }

  // Xoá user
  async remove(id: number): Promise<void> {
    const user = await this.findOne(id);
    await this.usersRepository.remove(user);
  }

  // // Lấy user theo email kèm password + refreshToken
  // async findByEmailWithPassword(email: string): Promise<User | null> {
  //   return await this.usersRepository.findOne({
  //     where: { email },
  //     select: ['id', 'email', 'username', 'password', 'role', 'refreshToken'],
  //   });
  // }

  // Lấy user theo id kèm refreshToken
  async findOneWithRefreshToken(id: number): Promise<User | null> {
    return await this.usersRepository.findOne({
      where: { id },
      select: ['id', 'email', 'role', 'refreshToken'],
    });
  }
}
