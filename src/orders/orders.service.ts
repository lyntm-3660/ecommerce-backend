import { Injectable, NotFoundException, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { CheckoutDto } from './dto/checkout.dto';
import { UserRole } from '../users/entities/user.entity';
import { CartService } from '../cart/cart.service';
import { ProductsService } from '../products/products.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @Inject(forwardRef(() => CartService))
    private cartService: CartService,
    @Inject(forwardRef(() => ProductsService))
    private productsService: ProductsService,
  ) {}

  async create(userId: number, createOrderDto: CreateOrderDto) {
    const orderData = {
      userId,
      orderNumber: this.generateOrderNumber(),
      status: 'pending' as any,
      paymentMethod: createOrderDto.paymentMethod as any,
      paymentStatus: 'pending' as any,
      subtotal: createOrderDto.subtotal,
      shippingFee: createOrderDto.shippingFee,
      taxAmount: createOrderDto.taxAmount,
      totalAmount: createOrderDto.totalAmount,
      customerName: createOrderDto.customerName,
      customerEmail: createOrderDto.customerEmail,
      customerPhone: createOrderDto.customerPhone,
      shippingAddress: createOrderDto.shippingAddress as any,
      notes: createOrderDto.notes,
      reviewStatus: 'pending' as any,
      reviewDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    };

    const order = this.orderRepository.create(orderData);
    const savedOrder = await this.orderRepository.save(order);

    // Create order items
    if (createOrderDto.items && createOrderDto.items.length > 0) {
      const orderItems = createOrderDto.items.map(item => 
        this.orderItemRepository.create({
          orderId: savedOrder.id,
          productId: item.productId,
          productName: item.productName,
          productPrice: item.productPrice,
          quantity: item.quantity,
          totalPrice: item.productPrice * item.quantity,
          isReviewed: false,
        })
      );
      await this.orderItemRepository.save(orderItems);

      // Giảm stock quantity cho từng sản phẩm
      for (const item of createOrderDto.items) {
        try {
          await this.productsService.decreaseStockQuantity(
            item.productId, 
            item.quantity
          );
          console.log(`✅ Đã giảm ${item.quantity} sản phẩm ${item.productId} khỏi kho`);
        } catch (error) {
          console.error(`❌ Lỗi giảm stock cho sản phẩm ${item.productId}:`, error);
          throw new Error(`Không đủ hàng cho sản phẩm ${item.productName}`);
        }
      }
    }

    return this.findOne(savedOrder.id, userId, UserRole.CUSTOMER);
  }

  async findAll(
    userId: number,
    userRole: string,
    options: { page: number; limit: number; status?: string } = { page: 1, limit: 10 }
  ) {
    const { page, limit, status } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('order.user', 'user')
      .orderBy('order.createdAt', 'DESC');

    // If user is not admin, only show their orders
    if (userRole !== UserRole.ADMIN) {
      queryBuilder.where('order.userId = :userId', { userId });
    }

    // Filter by status if provided
    if (status) {
      queryBuilder.andWhere('order.status = :status', { status });
    }

    const [orders, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    // Format orders for frontend
    const formattedOrders = orders.map(order => this.formatOrderForFrontend(order));

    return {
      orders: formattedOrders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: number, userId: number, userRole: string) {
    const queryBuilder = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('order.user', 'user')
      .where('order.id = :id', { id });

    // If user is not admin, only show their orders
    if (userRole !== UserRole.ADMIN) {
      queryBuilder.andWhere('order.userId = :userId', { userId });
    }

    const order = await queryBuilder.getOne();

    if (!order) {
      throw new NotFoundException('Đơn hàng không tồn tại');
    }

    return this.formatOrderForFrontend(order);
  }

  async update(id: number, updateOrderDto: UpdateOrderDto) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException('Đơn hàng không tồn tại');
    }

    await this.orderRepository.update(id, updateOrderDto as any);
    return this.findOne(id, order.userId, UserRole.ADMIN);
  }

  async remove(id: number) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException('Đơn hàng không tồn tại');
    }

    // Delete order items first
    await this.orderItemRepository.delete({ orderId: id });
    
    // Delete order
    await this.orderRepository.delete(id);
  }

  async cancel(id: number, userId: number) {
    const order = await this.orderRepository.findOne({ 
      where: { id, userId },
      relations: ['items']
    });
    
    if (!order) {
      throw new NotFoundException('Đơn hàng không tồn tại');
    }

    if (order.status === 'cancelled') {
      throw new ForbiddenException('Đơn hàng đã được hủy');
    }

    if (order.status === 'delivered') {
      throw new ForbiddenException('Không thể hủy đơn hàng đã giao');
    }

    // Tăng lại stock quantity cho từng sản phẩm
    if (order.items && order.items.length > 0) {
      for (const item of order.items) {
        try {
          await this.productsService.increaseStockQuantity(
            item.productId, 
            item.quantity
          );
          console.log(`✅ Đã hoàn lại ${item.quantity} sản phẩm ${item.productId} vào kho`);
        } catch (error) {
          console.error(`❌ Lỗi hoàn stock cho sản phẩm ${item.productId}:`, error);
          // Không throw error ở đây vì đã hủy order rồi
        }
      }
    }

    await this.orderRepository.update(id, { 
      status: 'cancelled' as any,
      paymentStatus: 'refunded' as any,
      reviewStatus: 'expired' as any
    });

    return this.findOne(id, userId, UserRole.CUSTOMER);
  }

  // Checkout from cart
  async checkoutFromCart(userId: number, checkoutDto: CheckoutDto) {
    // Get cart with items
    const cart = await this.cartService.getCart(userId);
    
    if (!cart.items || cart.items.length === 0) {
      throw new NotFoundException('Giỏ hàng trống');
    }

    // Filter selected items if specified
    let itemsToCheckout = cart.items;
    if (checkoutDto.selectedItemIds && checkoutDto.selectedItemIds.length > 0) {
      itemsToCheckout = cart.items.filter(item => 
        checkoutDto.selectedItemIds!.includes(item.id)
      );
    }

    if (itemsToCheckout.length === 0) {
      throw new NotFoundException('Không có sản phẩm nào được chọn');
    }

    // Calculate totals
    const subtotal = itemsToCheckout.reduce((sum, item) => 
      sum + (parseFloat(item.priceAtAdded.toString()) * item.quantity), 0
    );
    const totalAmount = subtotal + checkoutDto.shippingFee + checkoutDto.taxAmount;

    // Create order
    const orderData = {
      userId,
      orderNumber: this.generateOrderNumber(),
      status: 'pending' as any,
      paymentMethod: checkoutDto.paymentMethod as any,
      paymentStatus: 'pending' as any,
      subtotal,
      shippingFee: checkoutDto.shippingFee,
      taxAmount: checkoutDto.taxAmount,
      totalAmount,
      customerName: checkoutDto.customerName,
      customerEmail: checkoutDto.customerEmail,
      customerPhone: checkoutDto.customerPhone,
      shippingAddress: checkoutDto.shippingAddress as any,
      notes: checkoutDto.notes,
      reviewStatus: 'pending' as any,
      reviewDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    };

    const order = this.orderRepository.create(orderData);
    const savedOrder = await this.orderRepository.save(order);

    // Create order items from cart items
    const orderItems = itemsToCheckout.map(cartItem => 
      this.orderItemRepository.create({
        orderId: savedOrder.id,
        productId: cartItem.productId,
        productName: cartItem.product.name,
        productPrice: parseFloat(cartItem.priceAtAdded.toString()),
        quantity: cartItem.quantity,
        totalPrice: parseFloat(cartItem.priceAtAdded.toString()) * cartItem.quantity,
      })
    );

    await this.orderItemRepository.save(orderItems);

    // Giảm stock quantity cho từng sản phẩm
    for (const cartItem of itemsToCheckout) {
      try {
        await this.productsService.decreaseStockQuantity(
          cartItem.productId, 
          cartItem.quantity
        );
        console.log(`✅ Đã giảm ${cartItem.quantity} sản phẩm ${cartItem.productId} khỏi kho`);
      } catch (error) {
        console.error(`❌ Lỗi giảm stock cho sản phẩm ${cartItem.productId}:`, error);
        // Nếu giảm stock thất bại, có thể rollback order hoặc throw error
        throw new Error(`Không đủ hàng cho sản phẩm ${cartItem.product.name}`);
      }
    }

    // Remove checked out items from cart
    const itemIdsToRemove = itemsToCheckout.map(item => item.id);
    for (const itemId of itemIdsToRemove) {
      await this.cartService.removeFromCart(userId, itemId);
    }

    // Return order with items
    return this.findOne(savedOrder.id, userId, UserRole.CUSTOMER);
  }

  // Format order data for frontend OrderManagement
  private formatOrderForFrontend(order: any) {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      customerName: order.customerName || order.user?.username || 'N/A',
      customerEmail: order.customerEmail || order.user?.email || 'N/A',
      shippingAddress: order.shippingAddress,
      totalAmount: order.totalAmount,
      paymentMethod: order.paymentMethod,
      createdAt: order.createdAt,
      items: order.items?.map(item => ({
        name: item.product?.name || 'N/A',
        price: item.productPrice,
        quantity: item.quantity,
        image: null, // Products table doesn't have image column
        category: item.product?.category?.name || null,
      })) || [],
    };
  }

  private generateOrderNumber(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `ORD-${timestamp}-${random}`;
  }
}
