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
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@Controller('reviews')
@UseGuards(JwtAuthGuard)
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  async create(@Req() req: any, @Body() createReviewDto: CreateReviewDto) {
    const userId = req.user?.id;
    return {
      success: true,
      message: 'Tạo đánh giá thành công',
      data: await this.reviewsService.create(userId, createReviewDto),
    };
  }

  @Get()
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('productId') productId?: number,
    @Query('rating') rating?: number,
  ) {
    return {
      success: true,
      message: 'Lấy danh sách đánh giá thành công',
      data: await this.reviewsService.findAll({
        page,
        limit,
        productId,
        rating,
      }),
    };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return {
      success: true,
      message: 'Lấy thông tin đánh giá thành công',
      data: await this.reviewsService.findOne(id),
    };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateReviewDto: UpdateReviewDto,
    @Req() req: any,
  ) {
    const userId = req.user?.id;
    return {
      success: true,
      message: 'Cập nhật đánh giá thành công',
      data: await this.reviewsService.update(id, userId, updateReviewDto),
    };
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const userId = req.user?.id;
    await this.reviewsService.remove(id, userId);
    return {
      success: true,
      message: 'Xóa đánh giá thành công',
    };
  }

  @Post(':id/helpful')
  async toggleHelpful(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    const userId = req.user?.id;
    return {
      success: true,
      message: 'Cập nhật đánh giá hữu ích thành công',
      data: await this.reviewsService.toggleHelpful(id, userId),
    };
  }

  @Get('product/:productId')
  async findByProduct(
    @Param('productId', ParseIntPipe) productId: number,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return {
      success: true,
      message: 'Lấy đánh giá theo sản phẩm thành công',
      data: await this.reviewsService.findByProduct(productId, { page, limit }),
    };
  }
}
