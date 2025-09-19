import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsInt,
  IsArray,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty({ message: 'Tên sản phẩm không được để trống' })
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber({}, { message: 'Giá phải là số' })
  @Type(() => Number)
  @Min(0, { message: 'Giá không được âm' })
  price: number;

  @IsNumber({}, { message: 'Giá so sánh phải là số' })
  @Type(() => Number)
  @Min(0, { message: 'Giá so sánh không được âm' })
  @IsOptional()
  comparePrice?: number;

  @IsString()
  @IsOptional()
  subCategory?: string;

  @IsOptional()
  sizes?: string[];

  @IsNumber({}, { message: 'Số lượng phải là số' })
  @Type(() => Number)
  @Min(0, { message: 'Số lượng không được âm' })
  @IsOptional()
  stockQuantity?: number;

  @IsString()
  @IsOptional()
  brand?: string;

  @IsInt({ message: 'Category ID phải là số nguyên' })
  @IsNotEmpty({ message: 'Category ID không được để trống' })
  categoryId: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];
}
