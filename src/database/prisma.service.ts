import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '@prisma/client';

// Prisma 客户端单例封装
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const adapter = new PrismaMariaDb({
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 3306),
      user: process.env.DB_USER ?? 'root',
      password: process.env.DB_PASSWORD ?? 'password',
      database: process.env.DB_NAME ?? 'playground',
    });

    super({ adapter });
  }

  // 模块初始化时连接数据库
  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  // 应用关闭时断开数据库连接
  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
