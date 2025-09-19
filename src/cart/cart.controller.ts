import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  // Lấy giỏ hàng
  @Get()
  @UseGuards(JwtAuthGuard)
  async getCart(@Req() req: any) {
    const userId = req.user?.sub;
    return this.cartService.getCartWithDetails(userId);
  }

  // Thêm sản phẩm vào giỏ hàng
  @Post('add')
  @UseGuards(JwtAuthGuard)
  async addToCart(@Req() req: any, @Body() addToCartDto: AddToCartDto) {
    try {
      console.log('=== CART ADD DEBUG ===');
      console.log('Request body:', addToCartDto);
      console.log('User ID:', req.user?.sub);
      
      const userId = req.user?.sub;
      
      // Test load product trước
      console.log('Testing load product...');
      try {
        const product = await this.cartService['productsService'].findOne(addToCartDto.productId);
        console.log('Product found:', product);
      } catch (productError) {
        console.error('Error loading product:', productError);
        return {
          error: 'Product loading failed',
          message: productError.message,
          stack: productError.stack
        };
      }

      const result = await this.cartService.addToCart(addToCartDto, userId);
      console.log('Result:', result);
      return result;
    } catch (error) {
      console.error('Error in addToCart controller:', error);
      return {
        error: 'Cart add failed',
        message: error.message,
        stack: error.stack
      };
    }
  }


  //Cập nhật sản phẩm
  @Put('item/:itemId')
  @UseGuards(JwtAuthGuard)
  async updateCartItem(
    @Req() req: any,
    @Param('itemId', ParseIntPipe) itemId: number,
    @Body() updateDto: UpdateCartItemDto,
  ) {
    const userId = req.user?.sub;
    return this.cartService.updateCartItem(itemId, updateDto, userId);
  }

  // Xóa sản phẩm
  @Delete('item/:itemId')
  @UseGuards(JwtAuthGuard)
  async removeFromCart(@Req() req: any, @Param('itemId', ParseIntPipe) itemId: number) {
    const userId = req.user?.sub;
    return this.cartService.removeFromCart(itemId, userId);
  }

  // Alias endpoint for frontend compatibility
  @Delete('remove/:itemId')
  @UseGuards(JwtAuthGuard)
  async removeFromCartAlias(@Req() req: any, @Param('itemId', ParseIntPipe) itemId: number) {
    const userId = req.user?.sub;
    return this.cartService.removeFromCart(itemId, userId);
  }

  //Xóa giỏ hàng
  @Delete('clear')
  @UseGuards(JwtAuthGuard)
  async clearCart(@Req() req: any) {
    const userId = req.user?.sub;
    return this.cartService.clearCart(userId);
  }

  // THÊM: Toggle select item
  @Put('item/:itemId/select')
  @UseGuards(JwtAuthGuard)
  async toggleSelectItem(@Req() req: any, @Param('itemId', ParseIntPipe) itemId: number) {
    const userId = req.user?.sub;
    return this.cartService.toggleSelectItem(itemId, userId);
  }

  // THÊM: Select all items
  @Put('select-all')
  @UseGuards(JwtAuthGuard)
  async selectAllItems(@Req() req: any, @Body('selected') selected: boolean) {
    const userId = req.user?.sub;
    return this.cartService.selectAllItems(selected, userId);
  }

  // THÊM: Get selected items
  @Get('selected')
  @UseGuards(JwtAuthGuard)
  async getSelectedItems(@Req() req: any) {
    const userId = req.user?.sub;
    return this.cartService.getSelectedItems(userId);
  }
}
