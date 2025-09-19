import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Product } from '../products/entities/product.entity';
import { Order } from '../orders/entities/order.entity';
import { Review } from '../reviews/entities/review.entity';
import { Category } from '../categories/entities/category.entity';
import { Customer } from '../customers/entities/customer.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
  ) {}

  async getDashboardStats(period?: string, includeDetails?: boolean) {
    // Count total users from users table
    const totalUsers = await this.userRepository.count();
    
    // Count total products (all products)
    const totalProducts = await this.productRepository.count();
    
    // Count total orders (all orders)
    const totalOrders = await this.orderRepository.count();
    
    // Calculate total revenue (only orders with status 'shipping' and 'delivered')
    const revenueResult = await this.orderRepository
      .createQueryBuilder('order')
      .select('COALESCE(SUM(order.totalAmount), 0)', 'totalRevenue')
      .where('order.status IN (:...statuses)', { statuses: ['shipping', 'delivered'] })
      .getRawOne();
    
    const totalRevenue = parseFloat(revenueResult?.totalRevenue || '0');

    // Basic stats
    const basicStats = {
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue,
    };

    // If includeDetails is false, return only basic stats
    if (includeDetails === false) {
      return basicStats;
    }

    // Count orders by status
    const ordersByStatus = await this.orderRepository
      .createQueryBuilder('order')
      .select('order.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('order.status')
      .getRawMany();

    // Recent orders (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const recentOrders = await this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user')
      .where('order.createdAt >= :date', { date: sevenDaysAgo })
      .orderBy('order.createdAt', 'DESC')
      .limit(5)
      .getMany();

    // Top selling products
    const topSellingProducts = await this.orderRepository
      .createQueryBuilder('order')
      .leftJoin('order.items', 'item')
      .leftJoin('item.product', 'product')
      .select('product.id', 'productId')
      .addSelect('product.name', 'productName')
      .addSelect('SUM(item.quantity)', 'totalSold')
      .addSelect('SUM(item.totalPrice)', 'totalRevenue')
      .groupBy('product.id, product.name')
      .orderBy('totalSold', 'DESC')
      .limit(5)
      .getRawMany();

    // Recent Activity (last 3 activities)
    const recentActivity = await this.getRecentActivity();

    // Today Stats
    const todayStats = await this.getTodayStats();

    return {
      ...basicStats,
      ordersByStatus: ordersByStatus.reduce((acc, item) => {
        acc[item.status] = parseInt(item.count);
        return acc;
      }, {}),
      recentOrders: recentOrders.map(order => ({
        id: order.id,
        customerName: order.customerName,
        total: order.totalAmount,
        status: order.status,
        createdAt: order.createdAt,
      })),
      topSellingProducts: topSellingProducts.map(item => ({
        id: item.productId,
        name: item.productName,
        sales: parseInt(item.totalSold),
        revenue: parseFloat(item.totalRevenue),
      })),
      recentActivity,
      todayStats,
    };
  }

  async getRevenueStats() {
    // Revenue by month (last 12 months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const monthlyRevenue = await this.orderRepository
      .createQueryBuilder('order')
      .select('DATE_TRUNC(\'month\', order.createdAt)', 'month')
      .addSelect('SUM(order.totalAmount)', 'revenue')
      .addSelect('COUNT(*)', 'orderCount')
      .where('order.createdAt >= :date', { date: twelveMonthsAgo })
      .andWhere('order.paymentStatus = :status', { status: 'paid' })
      .groupBy('DATE_TRUNC(\'month\', order.createdAt)')
      .orderBy('month', 'ASC')
      .getRawMany();

    // Revenue by payment method
    const revenueByPaymentMethod = await this.orderRepository
      .createQueryBuilder('order')
      .select('order.paymentMethod', 'paymentMethod')
      .addSelect('SUM(order.totalAmount)', 'revenue')
      .addSelect('COUNT(*)', 'orderCount')
      .where('order.paymentStatus = :status', { status: 'paid' })
      .groupBy('order.paymentMethod')
      .getRawMany();

    // Today's revenue
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayRevenue = await this.orderRepository
      .createQueryBuilder('order')
      .select('SUM(order.totalAmount)', 'revenue')
      .addSelect('COUNT(*)', 'orderCount')
      .where('order.createdAt >= :start', { start: today })
      .andWhere('order.createdAt < :end', { end: tomorrow })
      .andWhere('order.paymentStatus = :status', { status: 'paid' })
      .getRawOne();

    return {
      monthlyRevenue: monthlyRevenue.map(item => ({
        month: item.month,
        revenue: parseFloat(item.revenue),
        orderCount: parseInt(item.orderCount),
      })),
      revenueByPaymentMethod: revenueByPaymentMethod.map(item => ({
        paymentMethod: item.paymentMethod,
        revenue: parseFloat(item.revenue),
        orderCount: parseInt(item.orderCount),
      })),
      todayRevenue: {
        revenue: parseFloat(todayRevenue?.revenue || '0'),
        orderCount: parseInt(todayRevenue?.orderCount || '0'),
      },
    };
  }

  async getRecentActivity() {
    const activities: any[] = [];

    // Get latest order
    const latestOrder = await this.orderRepository
      .createQueryBuilder('order')
      .orderBy('order.createdAt', 'DESC')
      .limit(1)
      .getOne();

    if (latestOrder) {
      activities.push({
        id: latestOrder.id,
        type: 'new_order',
        icon: '🛒',
        title: `Đơn hàng mới #${latestOrder.orderNumber}`,
        timeAgo: this.getTimeAgo(latestOrder.createdAt),
        timestamp: latestOrder.createdAt,
      });
    }

    // Get latest user
    const latestUser = await this.userRepository
      .createQueryBuilder('user')
      .where('user.role = :role', { role: 'customer' })
      .orderBy('user.createdAt', 'DESC')
      .limit(1)
      .getOne();

    if (latestUser) {
      activities.push({
        id: latestUser.id,
        type: 'new_user',
        icon: '👤',
        title: 'Người dùng mới đăng ký',
        timeAgo: this.getTimeAgo(latestUser.createdAt),
        timestamp: latestUser.createdAt,
      });
    }

    // Get latest product
    const latestProduct = await this.productRepository
      .createQueryBuilder('product')
      .orderBy('product.createdAt', 'DESC')
      .limit(1)
      .getOne();

    if (latestProduct) {
      activities.push({
        id: latestProduct.id,
        type: 'new_product',
        icon: '📦',
        title: 'Sản phẩm mới được thêm',
        timeAgo: this.getTimeAgo(latestProduct.createdAt),
        timestamp: latestProduct.createdAt,
      });
    }

    // Sort by timestamp and return top 3
    return activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 3);
  }

  async getTodayStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Orders today
    const ordersToday = await this.orderRepository
      .createQueryBuilder('order')
      .where('order.createdAt >= :start', { start: today })
      .andWhere('order.createdAt < :end', { end: tomorrow })
      .getCount();

    // Revenue today
    const revenueResult = await this.orderRepository
      .createQueryBuilder('order')
      .select('COALESCE(SUM(order.totalAmount), 0)', 'revenue')
      .where('order.createdAt >= :start', { start: today })
      .andWhere('order.createdAt < :end', { end: tomorrow })
      .andWhere('order.status = :status', { status: 'delivered' })
      .getRawOne();

    const revenueToday = parseFloat(revenueResult?.revenue || '0');

    // Best selling product today
    const bestSellingProduct = await this.orderRepository
      .createQueryBuilder('order')
      .leftJoin('order.items', 'item')
      .leftJoin('item.product', 'product')
      .select('product.name', 'productName')
      .addSelect('SUM(item.quantity)', 'totalSold')
      .where('order.createdAt >= :start', { start: today })
      .andWhere('order.createdAt < :end', { end: tomorrow })
      .andWhere('order.status = :status', { status: 'delivered' })
      .groupBy('product.id, product.name')
      .orderBy('totalSold', 'DESC')
      .limit(1)
      .getRawOne();

    return {
      ordersToday,
      revenueToday,
      bestSellingProduct: bestSellingProduct?.productName || 'Chưa có dữ liệu',
    };
  }

  private getTimeAgo(date: Date): string {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return `${diffInSeconds} giây trước`;
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} phút trước`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} giờ trước`;
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} ngày trước`;
    }
  }

  async getRecentActivities() {
    // Recent orders
    const recentOrders = await this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.user', 'user')
      .orderBy('order.createdAt', 'DESC')
      .limit(10)
      .getMany();

    // Recent reviews
    const recentReviews = await this.reviewRepository
      .createQueryBuilder('review')
      .leftJoinAndSelect('review.user', 'user')
      .leftJoinAndSelect('review.product', 'product')
      .orderBy('review.createdAt', 'DESC')
      .limit(10)
      .getMany();

    // Recent users
    const recentUsers = await this.userRepository
      .createQueryBuilder('user')
      .orderBy('user.createdAt', 'DESC')
      .limit(10)
      .getMany();

    return {
      recentOrders: recentOrders.map(order => ({
        id: order.id,
        type: 'order',
        title: `Đơn hàng mới #${order.orderNumber}`,
        description: `${order.customerName} - ${order.totalAmount.toLocaleString('vi-VN')} VNĐ`,
        status: order.status,
        createdAt: order.createdAt,
        user: {
          id: order.user?.id,
          email: order.user?.email,
        },
      })),
      recentReviews: recentReviews.map(review => ({
        id: review.id,
        type: 'review',
        title: `Đánh giá mới cho ${review.product?.name}`,
        description: `${review.user?.email} - ${review.rating} sao`,
        rating: review.rating,
        createdAt: review.createdAt,
        user: {
          id: review.user?.id,
          email: review.user?.email,
        },
        product: {
          id: review.product?.id,
          name: review.product?.name,
        },
      })),
      recentUsers: recentUsers.map(user => ({
        id: user.id,
        type: 'user',
        title: `Người dùng mới`,
        description: `${user.email} đã đăng ký`,
        createdAt: user.createdAt,
        user: {
          id: user.id,
          email: user.email,
        },
      })),
    };
  }
}
