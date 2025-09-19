import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  ParseIntPipe,
  UsePipes,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto } from './dto/query-product.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('products')
@UseGuards(JwtAuthGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // Tạo product mới (Admin only)
  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async create(@Body() createProductDto: CreateProductDto) {
    return {
      message: 'Tạo sản phẩm thành công',
      data: await this.productsService.create(createProductDto),
    };
  }

  // Lấy tất cả products với pagination (Public)
  @Public()
  @Get()
  async findAll(@Query() queryDto: QueryProductDto) {
    return {
      success: true,
      message: 'Lấy danh sách sản phẩm thành công',
      data: await this.productsService.findAll(queryDto),
    };
  }

  // Lấy product theo ID (Public)
  @Public()
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return {
      success: true,
      message: 'Lấy thông tin sản phẩm thành công',
      data: await this.productsService.findOne(id),
    };
  }

  // Lấy products theo category (Public)
  @Public()
  @Get('category/:categoryId')
  async findByCategory(@Param('categoryId', ParseIntPipe) categoryId: number) {
    return {
      success: true,
      message: 'Lấy sản phẩm theo danh mục thành công',
      data: await this.productsService.findByCategory(categoryId),
    };
  }

  // Cập nhật product (Admin only)
  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @UsePipes() // Tắt validation pipe
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: any, // Tạm thời dùng any để test
  ) {
    return {
      message: 'Cập nhật sản phẩm thành công',
      data: await this.productsService.update(id, updateProductDto),
    };
  }

  // Xóa product (Admin only)
  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.productsService.remove(id);
    return {
      message: 'Xóa sản phẩm thành công',
    };
  }
}
