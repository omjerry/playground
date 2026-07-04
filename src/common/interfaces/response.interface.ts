/******************************** 响应结构 ********************************/

// 成功响应统一结构
export interface ResponseResult<T> {
  code: number;
  data: T;
  msg: string;
}

// 分页响应内层结构
export interface PaginationResult<T> {
  count: number;
  data: T[];
  pageSize: number;
}

// 错误响应统一结构
export interface ErrorResponseResult {
  code: number;
  data: null;
  msg: string;
}
