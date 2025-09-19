import { IsArray, IsString, IsNumber, IsOptional, ValidateNested, IsEnum, IsObject } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderItemDto {
  @IsNumber()
  productId: number;

  @IsString()
  productName: string;

  @IsNumber()
  productPrice: number;

  @IsNumber()
  quantity: number;
}

export class CreateOrderDto {
  @IsString()
  customerName: string;

  @IsString()
  customerEmail: string;

  @IsString()
  customerPhone: string;

  @IsObject()
  shippingAddress: {
    house_number: string;
    street: string;
    ward: string;
    city: string;
  };

  @IsOptional()
  @IsString()
  notes?: string;

  @IsEnum(['cod', 'bank_transfer', 'credit_card'])
  paymentMethod: 'cod' | 'bank_transfer' | 'credit_card';

  @IsNumber()
  subtotal: number;

  @IsNumber()
  shippingFee: number;

  @IsNumber()
  taxAmount: number;

  @IsNumber()
  totalAmount: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];
}