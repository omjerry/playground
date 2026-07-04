import { PaginationDto } from '../dto/pagination.dto';

// Prisma 分页参数
export interface PrismaPagination {
  skip: number;
  take: number;
}

// 根据页码和每页数量计算 Prisma 查询参数
export function getPagination(query: PaginationDto): PrismaPagination {
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 10;

  return {
    skip: (page - 1) * pageSize,
    take: pageSize,
  };
}
