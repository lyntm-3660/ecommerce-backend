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
} from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UserRole } from 'src/users/entities/user.entity';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Public } from 'src/auth/decorators/public.decorator';

@Controller('categories')
@UseGuards(JwtAuthGuard)
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  // Tạo category mới (Admin only)
  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async create(@Body() createCategoryDto: CreateCategoryDto) {
    return {
      success: true,
      message: 'Tạo danh mục thành công',
      data: await this.categoriesService.create(createCategoryDto),
    };
  }

  // Lấy tất cả categories (Public)
  @Public()
  @Get()
  async findAll() {
    return {
      success: true,
      message: 'Lấy danh sách danh mục thành công',
      data: await this.categoriesService.findAll(),
    };
  }

  // Lấy category theo ID (Public)
  @Public()
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return {
      success: true,
      message: 'Lấy thông tin danh mục thành công',
      data: await this.categoriesService.findOne(id),
    };
  }

  // Cập nhật category (Admin only)
  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return {
      success: true,
      message: 'Cập nhật danh mục thành công',
      data: await this.categoriesService.update(id, updateCategoryDto),
    };
  }

  // Xóa category (Admin only)
  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.categoriesService.remove(id);
    return {
      success: true,
      message: 'Xóa danh mục thành công',
    };
  }
}
