import { UserRole } from '@prisma/client';
import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';

// 创建用户参数
export class CreateUserDto {
  @IsEmail({}, { message: 'email 必须是邮箱' })
  email!: string;

  @IsString({ message: 'password 必须是字符串' })
  @MinLength(6, { message: 'password 最少 6 位' })
  password!: string;

  @IsOptional()
  @IsString({ message: 'name 必须是字符串' })
  name?: string;

  @IsOptional()
  @IsEnum(UserRole, { message: 'role 只能是 USER 或 ADMIN' })
  role?: UserRole;
}
