import { IsInt, IsNotEmpty, Min } from 'class-validator';
import { CreateOrderDto } from './create-order.dto';

export class BuyNowOrderDto extends CreateOrderDto {
  @IsInt()
  @IsNotEmpty()
  productId: number;

  @IsInt()
  @Min(1)
  quantity: number;
}
