import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartItem } from './entities/cart-item.entity';
import { Cart } from './entities/cart.entity';
import { ProductsService } from '../products/products.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
    private productsService: ProductsService,
  ) {}

  // Tạo cart mới cho user (chỉ dùng khi đăng ký)
  async createCart(userId: number): Promise<Cart> {
    try {
      const cart = this.cartRepository.create({
        userId,
      });
      const savedCart = await this.cartRepository.save(cart);
      savedCart.items = [];
      console.log(`✅ Created new cart for user ${userId}`);
      return savedCart;
    } catch (error) {
      console.error('Error in createCart:', error);
      throw error;
    }
  }

  // Lấy cart của user (đã được tạo khi đăng ký)
  async getCart(userId: number): Promise<Cart> {
    try {
      // Tìm cart của user (đã được tạo khi đăng ký)
      const cart = await this.cartRepository.findOne({
        where: { userId },
        relations: ['items', 'items.product'],
      });

      if (!cart) {
        throw new Error(`Cart not found for user ${userId}. User should have a cart after registration.`);
      }

      return cart;
    } catch (error) {
      console.error('Error in getCart:', error);
      throw error;
    }
  }

  // Thêm vào giỏ hàng
  async addToCart(addToCartDto: AddToCartDto, userId: number) {
    try {
      console.log('=== ADD TO CART DEBUG ===');
      console.log('User ID:', userId);
      console.log('Product ID:', addToCartDto.productId);
      console.log('Quantity:', addToCartDto.quantity);

      const cart = await this.getCart(userId);
      console.log('Cart created:', cart);

      const product = await this.productsService.findOne(addToCartDto.productId);
      console.log('Product found:', product);

      if (!product) {
        throw new NotFoundException('Product not found');
      }

      // Check stock
      if (product.stockQuantity < addToCartDto.quantity) {
        throw new Error('Insufficient stock');
      }

      // kiểm tra nếu sản phẩm đã có trong giỏ hàng
      let cartItem = cart.items.find(
        (item) => item.productId === addToCartDto.productId,
      );

      if (cartItem) {
        // cập nhật số lượng
        cartItem.quantity += addToCartDto.quantity;
        await this.cartItemRepository.save(cartItem);
      } else {
        // Thêm sản phẩm mới
        cartItem = this.cartItemRepository.create({
          cartId: cart.id,
          productId: addToCartDto.productId,
          quantity: addToCartDto.quantity,
          priceAtAdded: Number(product.price),
          isSelected: false,
        });
        await this.cartItemRepository.save(cartItem);
      }

      return this.getCartWithDetails(userId);
    } catch (error) {
      console.error('Error in addToCart:', error);
      throw error;
    }
  }

  // Lấy giỏ hàng với thông tin chi tiết
  async getCartWithDetails(userId: number) {
    try {
      const cart = await this.getCart(userId);

      // Tính tổng
      const items = cart.items.map((item) => ({
        id: item.id,
        product: item.product,
        quantity: item.quantity,
        subtotal: Number(item.product.price) * item.quantity,
        isSelected: item.isSelected,
        priceAtAdded: item.priceAtAdded,
        addedAt: item.addedAt,
      }));

      const selectedItems = items.filter((item) => item.isSelected);
      const selectedTotal = selectedItems.reduce(
        (sum, item) => sum + item.subtotal,
        0,
      );

      return {
        success: true,
        data: {
          id: cart.id,
          items,
          itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
          selectedItems,
          selectedTotal,
          summary: {
            totalItems: items.length,
            totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
            totalAmount: items.reduce((sum, item) => sum + item.subtotal, 0),
            selectedAmount: selectedTotal,
          }
        }
      };
    } catch (error) {
      console.error('Error in getCart:', error);
      throw error;
    }
  }

  // Cập nhật sản phẩm trong giỏ hàng
  async updateCartItem(itemId: number, updateDto: UpdateCartItemDto, userId: number) {
    const cart = await this.getCart(userId);
    const cartItem = cart.items.find((item) => item.id === itemId);

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    cartItem.quantity = updateDto.quantity;
    await this.cartItemRepository.save(cartItem);

    return this.getCart(userId);
  }

  // xóa sản phẩm khỏi giỏ hàng
  async removeFromCart(itemId: number, userId: number) {
    const cart = await this.getCart(userId);
    const cartItem = cart.items.find((item) => item.id === itemId);

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    await this.cartItemRepository.remove(cartItem);
    return this.getCart(userId);
  }

  // làm sạch giỏ hàng
  async clearCart(userId: number) {
    const cart = await this.getCart(userId);
    await this.cartItemRepository.delete({ cartId: cart.id });
    return { 
      success: true, 
      message: 'Cart cleared successfully' 
    };
  }

  // THÊM: Method để toggle select items
  async toggleSelectItem(itemId: number, userId: number) {
    const cart = await this.getCart(userId);
    const cartItem = cart.items.find((item) => item.id === itemId);

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    cartItem.isSelected = !cartItem.isSelected;
    await this.cartItemRepository.save(cartItem);
    return this.getCart(userId);
  }

  // THÊM: Select all/none
  async selectAllItems(selected: boolean, userId: number) {
    const cart = await this.getCart(userId);

    await Promise.all(
      cart.items.map((item) => {
        item.isSelected = selected;
        return this.cartItemRepository.save(item);
      }),
    );

    return this.getCart(userId);
  }

  // THÊM: Get selected items for checkout
  async getSelectedItems(userId: number) {
    const cart = await this.getCart(userId);
    return {
      success: true,
      data: cart.items.filter((item) => item.isSelected)
    };
  }

}
