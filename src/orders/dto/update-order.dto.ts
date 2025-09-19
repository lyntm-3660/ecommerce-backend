import { PartialType } from '@nestjs/mapped-types';
import { CreateOrderDto } from './create-order.dto';
import { IsEnum, IsOptional } from 'class-validator';

export class UpdateOrderDto extends PartialType(CreateOrderDto) {
  @IsOptional()
  @IsEnum(['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'])
  status?: 'pending' | 'confirmed' | 'shipping' | 'delivered' | 'cancelled';

  @IsOptional()
  @IsEnum(['pending', 'paid', 'failed', 'refunded'])
  paymentStatus?: 'pending' | 'paid' | 'failed' | 'refunded';

  @IsOptional()
  @IsEnum(['pending', 'reviewed', 'expired'])
  reviewStatus?: 'pending' | 'reviewed' | 'expired';
}
