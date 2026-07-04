import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { ResponseResult } from '../interfaces/response.interface';

// 成功响应统一包装
@Injectable()
export class ResponseInterceptor<T>
  implements NestInterceptor<T, ResponseResult<T>>
{
  // 将业务数据包装为统一成功结构
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ResponseResult<T>> {
    return next.handle().pipe(
      map((data: T) => ({
        code: 0,
        data,
        msg: 'success',
      })),
    );
  }
}
