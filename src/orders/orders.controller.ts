import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseIntPipe,
  Query,
  Req,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post('from-cart')
  async checkoutFromCart(@Req() req: any, @Body() checkoutDto: any) {
    const userId = req.user?.sub;
    return {
      success: true,
      message: 'Đặt hàng từ giỏ hàng thành công',
      data: await this.ordersService.checkoutFromCart(userId, checkoutDto),
    };
  }

  @Post()
  async create(@Req() req: any, @Body() createOrderDto: CreateOrderDto) {
    const userId = req.user?.sub;
    return {
      success: true,
      message: 'Tạo đơn hàng thành công',
      data: await this.ordersService.create(userId, createOrderDto),
    };
  }

  @Get()
  async findAll(
    @Req() req: any,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('status') status?: string,
  ) {
    const userId = req.user?.sub;
    const userRole = req.user?.role;
    
    return {
      success: true,
      message: 'Lấy danh sách đơn hàng thành công',
      data: await this.ordersService.findAll(userId, userRole, {
        page,
        limit,
        status,
      }),
    };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const userId = req.user?.sub;
    const userRole = req.user?.role;
    
    return {
      success: true,
      message: 'Lấy thông tin đơn hàng thành công',
      data: await this.ordersService.findOne(id, userId, userRole),
    };
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateOrderDto: UpdateOrderDto,
  ) {
    return {
      success: true,
      message: 'Cập nhật đơn hàng thành công',
      data: await this.ordersService.update(id, updateOrderDto),
    };
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.ordersService.remove(id);
    return {
      success: true,
      message: 'Xóa đơn hàng thành công',
    };
  }

  @Post(':id/cancel')
  async cancel(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const userId = req.user?.sub;
    return {
      success: true,
      message: 'Hủy đơn hàng thành công',
      data: await this.ordersService.cancel(id, userId),
    };
  }
}
