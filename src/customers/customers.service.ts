import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './entities/customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { UsersService } from '../users/users.service';
import { UserRole } from '../users/entities/user.entity';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer)
    private customersRepository: Repository<Customer>,
    private usersService: UsersService,
  ) {}

  // Tạo customer mới
  async create(createCustomerDto: CreateCustomerDto): Promise<Customer> {
    const { email, username, password, fullname, phone, avatar, address, isActive } = createCustomerDto;

    // 1. Tạo user trước
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await this.usersService.create({
      email,
      username,
      password: hashedPassword,
      role: UserRole.CUSTOMER,
    });

    // 2. Tạo customer với thông tin bổ sung
    const customer = this.customersRepository.create({
      userId: user.id,
      fullname,
      phone,
      avatar,
      address,
      isActive: isActive ?? true,
    });

    return await this.customersRepository.save(customer);
  }

  // Lấy tất cả customers
  async findAll(): Promise<Customer[]> {
    return this.customersRepository.find({
      relations: ['user'],
      select: {
        id: true,
        fullname: true,
        phone: true,
        avatar: true,
        address: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
        user: {
          id: true,
          email: true,
          username: true,
          role: true,
        },
      },
    });
  }

  // Lấy customer theo id
  async findOne(id: number): Promise<Customer> {
    const customer = await this.customersRepository.findOne({
      where: { id },
      relations: ['user'],
      select: {
        id: true,
        fullname: true,
        phone: true,
        avatar: true,
        address: true,
        isActive: true,
        lastLogin: true,
        createdAt: true,
        updatedAt: true,
        user: {
          id: true,
          email: true,
          username: true,
          role: true,
        },
      },
    });

    if (!customer) {
      throw new Error('Customer không tồn tại');
    }

    return customer;
  }

  // Lấy customer theo user ID
  async findByUserId(userId: number): Promise<Customer | null> {
    try {
      console.log('Finding customer by userId:', userId);
      const customer = await this.customersRepository.findOne({
        where: { userId },
        select: {
          id: true,
          userId: true,
          fullname: true,
          phone: true,
          avatar: true,
          address: true,
          isActive: true,
          lastLogin: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      console.log('Customer found:', customer);
      return customer;
    } catch (error) {
      console.error('Error in findByUserId:', error);
      return null;
    }
  }

  // Cập nhật customer
  async update(id: number, updateCustomerDto: UpdateCustomerDto): Promise<Customer> {
    const customer = await this.findOne(id);
    
    // Cập nhật thông tin customer
    Object.assign(customer, updateCustomerDto);
    
    return await this.customersRepository.save(customer);
  }

  // Cập nhật last login
  async updateLastLogin(id: number): Promise<void> {
    await this.customersRepository.update(id, { lastLogin: new Date() });
  }

  // Xóa customer
  async remove(id: number): Promise<void> {
    const customer = await this.findOne(id);
    await this.customersRepository.remove(customer);
  }

  // Tạo customer cho user đã có sẵn
  async createForUser(userId: number): Promise<Customer> {
    try {
      console.log('Creating customer for userId:', userId);
      
      // Tạo customer với thông tin mặc định
      const customer = new Customer();
      customer.userId = userId;
      customer.fullname = `User ${userId}`;
      customer.phone = null;
      customer.avatar = null;
      customer.address = null;
      customer.isActive = true;

      console.log('Customer created:', customer);
      return await this.customersRepository.save(customer);
    } catch (error) {
      console.error('Error in createForUser:', error);
      throw new Error('Không thể tạo customer profile');
    }
  }
}
