# NestJS Prisma MySQL Starter

这是一个从零创建的 NestJS + Prisma + MySQL 后端项目模板，适合新项目启动使用。项目内置用户模块、DTO 参数校验、统一成功响应、统一异常响应、分页封装、PrismaService、Docker MySQL 和开发规范。

## 技术栈

- NestJS
- TypeScript
- Prisma ORM
- MySQL
- class-validator
- class-transformer
- @nestjs/config
- bcryptjs
- 全局 ValidationPipe
- 全局响应拦截器
- 全局异常过滤器
- RESTful API

## 目录结构

```txt
src/
├─ common/
│  ├─ dto/
│  │  └─ pagination.dto.ts
│  ├─ filters/
│  │  └─ http-exception.filter.ts
│  ├─ interceptors/
│  │  └─ response.interceptor.ts
│  ├─ interfaces/
│  │  └─ response.interface.ts
│  └─ utils/
│     └─ pagination.util.ts
├─ config/
│  └─ configuration.ts
├─ database/
│  ├─ prisma.module.ts
│  └─ prisma.service.ts
├─ modules/
│  └─ users/
│     ├─ dto/
│     │  ├─ create-user.dto.ts
│     │  ├─ update-user.dto.ts
│     │  └─ query-user.dto.ts
│     ├─ users.controller.ts
│     ├─ users.service.ts
│     └─ users.module.ts
├─ app.module.ts
└─ main.ts
```

## 环境变量

复制环境变量文件：

```bash
cp .env.example .env
```

`.env.example` 已包含：

```env
NODE_ENV=development
PORT=3000

DATABASE_URL="mysql://root:password@localhost:3306/playground"

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=playground
```

`DATABASE_URL` 用于 Prisma migration / generate。其他 `DB_*` 字段保留为运行时配置扩展。数据库名统一为 `playground`。

## 安装依赖

```bash
npm install
```

## 启动 MySQL

项目提供 Docker Compose 配置，本地启动后会自动创建 `playground` 数据库：

```bash
docker compose up -d
```

如果不使用 Docker，可以手动创建数据库：

```sql
CREATE DATABASE IF NOT EXISTS playground
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

## Prisma Migration

首次生成数据库表：

```bash
npx prisma migrate dev --name init
```

生成 Prisma Client：

```bash
npm run prisma:generate
```

打开 Prisma Studio：

```bash
npm run prisma:studio
```

## 启动项目

推荐启动流程：

```bash
npm install

cp .env.example .env

docker compose up -d

npx prisma migrate dev --name init

npm run start:dev
```

接口前缀为 `/api`，用户列表示例：

```txt
GET http://localhost:3000/api/users
```

## API 示例

创建用户：

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "jerry@example.com",
    "password": "123456",
    "name": "Jerry",
    "role": "USER"
  }'
```

查询用户列表：

```bash
curl "http://localhost:3000/api/users?page=1&pageSize=10&keyword=jerry"
```

查询单个用户：

```bash
curl http://localhost:3000/api/users/1
```

更新用户：

```bash
curl -X PATCH http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jerry Updated"
  }'
```

删除用户：

```bash
curl -X DELETE http://localhost:3000/api/users/1
```

## 统一成功响应

所有成功响应都会由全局响应拦截器包装：

```ts
{
  code: number;
  data: T;
  msg: string;
}
```

示例：

```json
{
  "code": 0,
  "data": {
    "id": 1,
    "email": "jerry@example.com",
    "name": "Jerry",
    "role": "USER",
    "isActive": true,
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z"
  },
  "msg": "success"
}
```

## 统一错误响应

所有错误响应都会由全局异常过滤器包装：

```ts
{
  code: number;
  data: null;
  msg: string;
}
```

示例：

```json
{
  "code": 400,
  "data": null,
  "msg": "参数错误"
}
```

Prisma 常见错误映射：

```txt
P2002 -> 邮箱已存在
P2025 -> 记录不存在
```

## 分页格式

分页接口外层仍然使用统一成功响应，内层 `data` 固定为：

```ts
{
  count: number;
  data: T[];
  pageSize: number;
}
```

示例：

```json
{
  "code": 0,
  "data": {
    "count": 100,
    "data": [],
    "pageSize": 10
  },
  "msg": "success"
}
```

## 用户接口

```txt
POST   /api/users
GET    /api/users
GET    /api/users/:id
PATCH  /api/users/:id
DELETE /api/users/:id
```

用户接口不会返回 `password` 字段。创建和更新密码时会使用 bcryptjs 加密。

## 常用命令

```bash
npm run start
npm run start:dev
npm run build
npm run lint
npm run format
npm run prisma:generate
npm run prisma:migrate
npm run prisma:deploy
npm run prisma:studio
npm run prisma:reset
```

## 常见问题

数据库连接失败时，先确认 MySQL 已启动：

```bash
docker compose ps
```

如果本地 3306 端口已被占用，可以修改 `docker-compose.yml` 的端口映射，并同步更新 `.env` 中的 `DATABASE_URL`。

如果数据库不存在，可以使用 Docker Compose 自动创建，或手动执行建库 SQL。数据库名必须保持为 `playground`。

## AGENTS.md 说明

根目录 `AGENTS.md` 保存本项目长期开发规则，供 Codex、AI Agent 或其他代码生成工具使用。修改项目时应遵循其中的响应格式、错误格式、分页格式、Prisma、Users 模块和安全规范。
