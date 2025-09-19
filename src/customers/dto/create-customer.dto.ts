import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsEmail, MinLength, MaxLength } from 'class-validator';

export class CreateCustomerDto {
  @IsEmail({}, { message: 'Vui lòng cung cấp email hợp lệ' })
  email: string;

  @IsString({ message: 'Username phải là chuỗi ký tự' })
  @MinLength(3, { message: 'Username phải có ít nhất 3 ký tự' })
  @MaxLength(20, { message: 'Username không được vượt quá 20 ký tự' })
  username: string;

  @IsString({ message: 'Password phải là chuỗi ký tự' })
  @MinLength(6, { message: 'Password phải có ít nhất 6 ký tự' })
  @MaxLength(20, { message: 'Password không được vượt quá 20 ký tự' })
  password: string;

  @IsString({ message: 'Fullname phải là chuỗi ký tự' })
  @IsNotEmpty({ message: 'Fullname không được để trống' })
  @MinLength(2, { message: 'Fullname phải có ít nhất 2 ký tự' })
  @MaxLength(100, { message: 'Fullname không được vượt quá 100 ký tự' })
  fullname: string;

  @IsOptional()
  @IsString({ message: 'Phone phải là chuỗi ký tự' })
  @MaxLength(20, { message: 'Phone không được vượt quá 20 ký tự' })
  phone?: string;

  @IsOptional()
  @IsString({ message: 'Avatar phải là URL hợp lệ' })
  @MaxLength(500, { message: 'Avatar URL không được vượt quá 500 ký tự' })
  avatar?: string;

  @IsOptional()
  @IsString({ message: 'Address phải là chuỗi ký tự' })
  @MaxLength(1000, { message: 'Address không được vượt quá 1000 ký tự' })
  address?: string;

  @IsOptional()
  @IsBoolean({ message: 'isActive phải là boolean' })
  isActive?: boolean;
}




