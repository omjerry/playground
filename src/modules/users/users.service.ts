import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PaginationResult } from '../../common/interfaces/response.interface';
import { getPagination } from '../../common/utils/pagination.util';
import { PrismaService } from '../../database/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

// 用户公开返回字段
const userSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

type UserResponse = Pick<
  User,
  'id' | 'email' | 'name' | 'role' | 'isActive' | 'createdAt' | 'updatedAt'
>;

// 用户业务逻辑
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  // 创建用户并加密密码
  async create(dto: CreateUserDto): Promise<UserResponse> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
      select: { id: true },
    });

    if (existingUser) {
      throw new ConflictException('邮箱已存在');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    return this.prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name,
        password: hashedPassword,
        role: dto.role,
      },
      select: userSelect,
    });
  }

  // 分页查询用户列表
  async findAll(query: QueryUserDto): Promise<PaginationResult<UserResponse>> {
    const pageSize = query.pageSize ?? 10;
    const pagination = getPagination(query);
    const where = this.buildUserWhere(query);

    const [count, users] = await this.prisma.$transaction([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        ...pagination,
        orderBy: { createdAt: 'desc' },
        select: userSelect,
      }),
    ]);

    return {
      count,
      data: users,
      pageSize,
    };
  }

  // 根据 id 查询用户
  async findOne(id: number): Promise<UserResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: userSelect,
    });

    if (!user) {
      throw new NotFoundException('用户不存在');
    }

    return user;
  }

  // 更新用户信息
  async update(id: number, dto: UpdateUserDto): Promise<UserResponse> {
    await this.findOne(id);

    if (dto.email) {
      await this.ensureEmailAvailable(dto.email, id);
    }

    const data: Prisma.UserUpdateInput = {
      email: dto.email,
      name: dto.name,
      role: dto.role,
      isActive: dto.isActive,
    };

    if (dto.password) {
      data.password = await bcrypt.hash(dto.password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data,
      select: userSelect,
    });
  }

  // 删除用户
  async remove(id: number): Promise<{ success: true }> {
    await this.findOne(id);
    await this.prisma.user.delete({ where: { id } });

    return { success: true };
  }

  // 组装用户筛选条件
  private buildUserWhere(query: QueryUserDto): Prisma.UserWhereInput {
    const where: Prisma.UserWhereInput = {};

    if (query.keyword) {
      where.OR = [
        { email: { contains: query.keyword } },
        { name: { contains: query.keyword } },
      ];
    }

    if (query.role) {
      where.role = query.role;
    }

    if (typeof query.isActive === 'boolean') {
      where.isActive = query.isActive;
    }

    return where;
  }

  // 检查邮箱是否被其他用户占用
  private async ensureEmailAvailable(email: string, currentUserId: number): Promise<void> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser && existingUser.id !== currentUserId) {
      throw new ConflictException('邮箱已存在');
    }
  }
}
