import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Prisma CLI 配置，Prisma 7 起 datasource URL 放在这里
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? 'mysql://root:password@localhost:3306/playground',
  },
});
