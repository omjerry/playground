import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

// Prisma 全局模块，避免重复创建客户端
@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
