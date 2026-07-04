import { UserRole } from '@prisma/client';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

// 更新用户参数
export class UpdateUserDto {
  @IsOptional()
  @IsEmail({}, { message: 'email 必须是邮箱' })
  email?: string;

  @IsOptional()
  @IsString({ message: 'password 必须是字符串' })
  @MinLength(6, { message: 'password 最少 6 位' })
  password?: string;

  @IsOptional()
  @IsString({ message: 'name 必须是字符串' })
  name?: string;

  @IsOptional()
  @IsEnum(UserRole, { message: 'role 只能是 USER 或 ADMIN' })
  role?: UserRole;

  @IsOptional()
  @IsBoolean({ message: 'isActive 必须是布尔值' })
  isActive?: boolean;
}
