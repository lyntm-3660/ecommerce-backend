import { IsString, IsOptional, IsEnum, IsNumber, IsArray, ValidateNested, IsObject } from 'class-validator';
import { Type } from 'class-transformer';

export class CheckoutDto {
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
  shippingFee: number;

  @IsNumber()
  taxAmount: number;

  @IsOptional()
  @IsArray()
  selectedItemIds?: number[]; // IDs của cart items được chọn để checkout
}


