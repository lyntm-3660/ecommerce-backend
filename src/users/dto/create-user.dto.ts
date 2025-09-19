import { IsEmail, IsString, MinLength, MaxLength, IsOptional, IsEnum } from 'class-validator';
import { UserRole } from '../entities/user.entity';

export class CreateUserDto {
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

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
