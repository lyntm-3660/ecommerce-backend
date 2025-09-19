import { IsNumber, IsInt, Min } from 'class-validator';

export class AddToCartDto {
  @IsInt()
  productId: number;

  @IsNumber()
  @Min(1)
  quantity: number;
}
