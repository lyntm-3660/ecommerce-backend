import { Module } from '@nestjs/common';
import { TestController } from './test.controller';
import { AdminService } from '../admin/admin.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Product } from '../products/entities/product.entity';
import { Order } from '../orders/entities/order.entity';
import { Review } from '../reviews/entities/review.entity';
import { Category } from '../categories/entities/category.entity';
import { Customer } from '../customers/entities/customer.entity';
import { CustomersModule } from '../customers/customers.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Product,
      Order,
      Review,
      Category,
      Customer,
    ]),
    CustomersModule,
  ],
  controllers: [TestController],
  providers: [AdminService],
})
export class TestModule {}
