import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Response } from 'express';
import { ErrorResponseResult } from '../interfaces/response.interface';

// 全局异常统一处理
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  // 捕获并转换所有异常响应
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const errorResult = this.resolveException(exception);

    response.status(errorResult.code).json(errorResult);
  }

  // 解析异常类型并生成统一错误结构
  private resolveException(exception: unknown): ErrorResponseResult {
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      return this.resolvePrismaException(exception);
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();

      return {
        code: status,
        data: null,
        msg: this.resolveHttpExceptionMessage(exception),
      };
    }

    return {
      code: HttpStatus.INTERNAL_SERVER_ERROR,
      data: null,
      msg: '服务器内部错误',
    };
  }

  // 转换 Nest HTTP 异常提示
  private resolveHttpExceptionMessage(exception: HttpException): string {
    const response = exception.getResponse();

    if (typeof response === 'string') {
      return response;
    }

    if (this.isHttpErrorBody(response)) {
      const message = response.message;

      if (Array.isArray(message)) {
        return message[0] ?? '参数错误';
      }

      return message ?? '参数错误';
    }

    return exception.message || '请求错误';
  }

  // 转换 Prisma 常见错误提示
  private resolvePrismaException(
    exception: Prisma.PrismaClientKnownRequestError,
  ): ErrorResponseResult {
    if (exception.code === 'P2002') {
      return {
        code: HttpStatus.CONFLICT,
        data: null,
        msg: '邮箱已存在',
      };
    }

    if (exception.code === 'P2025') {
      return {
        code: HttpStatus.NOT_FOUND,
        data: null,
        msg: '记录不存在',
      };
    }

    return {
      code: HttpStatus.INTERNAL_SERVER_ERROR,
      data: null,
      msg: '数据库操作失败',
    };
  }

  // 判断 Nest 默认错误体结构
  private isHttpErrorBody(value: unknown): value is { message?: string | string[] } {
    return typeof value === 'object' && value !== null && 'message' in value;
  }
}
