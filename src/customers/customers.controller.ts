import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  ParseIntPipe,
} from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('customers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  // Tạo customer mới (chỉ admin)
  @Post()
  @Roles(UserRole.ADMIN)
  create(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customersService.create(createCustomerDto);
  }

  // Lấy tất cả customers (chỉ admin)
  @Get()
  @Roles(UserRole.ADMIN)
  findAll() {
    return this.customersService.findAll();
  }

  // Lấy thông tin customer theo ID (chỉ admin)
  @Get(':id')
  @Roles(UserRole.ADMIN)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.findOne(id);
  }

  // Lấy profile của customer hiện tại
  @Get('profile/me')
  @Roles(UserRole.CUSTOMER)
  async getMyProfile(@Req() req: any) {
    try {
      const userId = req.user.sub;
      
      // Tìm customer hiện tại
      let customer = await this.customersService.findByUserId(userId);
      
      // Nếu chưa có customer, tạo mới tự động
      if (!customer) {
        console.log('Creating new customer for user:', userId);
        customer = await this.customersService.createForUser(userId);
        console.log('Customer created:', customer);
      }
      
      return customer;
    } catch (error) {
      console.error('Error in getMyProfile:', error);
      throw error;
    }
  }

  // Cập nhật profile của customer hiện tại
  @Patch('profile/me')
  @Roles(UserRole.CUSTOMER)
  async updateMyProfile(@Req() req: any, @Body() updateCustomerDto: UpdateCustomerDto) {
    const userId = req.user.sub;
    
    // Tìm customer hiện tại
    let customer = await this.customersService.findByUserId(userId);
    
    // Nếu chưa có customer, tạo mới
    if (!customer) {
      customer = await this.customersService.createForUser(userId);
    }
    
    return this.customersService.update(customer.id, updateCustomerDto);
  }

  // Cập nhật customer theo ID (chỉ admin)
  @Patch(':id')
  @Roles(UserRole.ADMIN)
  update(@Param('id', ParseIntPipe) id: number, @Body() updateCustomerDto: UpdateCustomerDto) {
    return this.customersService.update(id, updateCustomerDto);
  }

  // Xóa customer (chỉ admin)
  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.remove(id);
  }
}

