import { UserRole } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto';

// 用户列表查询参数
export class QueryUserDto extends PaginationDto {
  @IsOptional()
  @IsString({ message: 'keyword 必须是字符串' })
  keyword?: string;

  @IsOptional()
  @IsEnum(UserRole, { message: 'role 只能是 USER 或 ADMIN' })
  role?: UserRole;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean({ message: 'isActive 必须是布尔值' })
  isActive?: boolean;
}
