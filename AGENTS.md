# AGENTS.md

## Project Overview

This project is a NestJS + Prisma + MySQL backend template.

The database name is:

```txt
playground
```

The goal is to provide a clean starter structure with:

- NestJS
- TypeScript
- Prisma ORM
- MySQL
- DTO validation
- Unified success response
- Unified error response
- Pagination helper
- PrismaService wrapper
- Users module example
- Docker MySQL setup
- RESTful API conventions

When modifying this project, prioritize correctness, consistency, maintainability, and runnable code.

---

## Tech Stack

Use:

- NestJS
- TypeScript
- Prisma ORM
- MySQL
- @nestjs/config
- class-validator
- class-transformer
- bcryptjs or bcrypt
- RESTful API
- Global ValidationPipe
- Global response interceptor
- Global exception filter

Do not replace Prisma with TypeORM or another ORM unless explicitly requested.

---

## API Response Contract

All successful API responses must use:

```ts
{
  code: number;
  data: T;
  msg: string;
}
```

Default success response:

```json
{
  "code": 0,
  "data": {},
  "msg": "success"
}
```

Rules:

- Use `code`, not `statusCode`.
- Use `msg`, not `message`.
- Use `data` for the response payload.
- Do not add `timestamp`.
- Do not add `path`.
- Do not add `error`.
- Normal successful requests should use `code: 0`.

---

## Error Response Contract

All errors must use:

```ts
{
  code: number;
  data: null;
  msg: string;
}
```

Example:

```json
{
  "code": 400,
  "data": null,
  "msg": "参数错误"
}
```

Rules:

- `code` should usually be the HTTP status code.
- `data` must be `null`.
- `msg` must be a friendly error message.
- Do not return `message`.
- Do not return `error`.
- Do not return `timestamp`.
- Do not return `path`.

Prisma error mapping:

```txt
P2002 -> 唯一字段冲突，例如：邮箱已存在
P2025 -> 记录不存在
```

---

## Pagination Response Contract

Pagination APIs must return this shape inside the outer `data` field:

```ts
{
  count: number;
  data: T[];
  pageSize: number;
}
```

Full example:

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

Rules:

- `count` means the total number of matching records.
- `data` means the current page records.
- `pageSize` means the size of the current page.
- Query parameters may include `page` and `pageSize`.
- Response must not include `page`.
- Response must not include `totalPages`.
- Do not use `list`.
- Do not use `pagination`.

---

## Prisma Rules

Use Prisma as the only ORM.

Required Prisma model:

```prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String?
  password  String
  role      UserRole @default(USER)
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

enum UserRole {
  USER
  ADMIN
}
```

Rules:

- Use MySQL as the database.
- Database name must be `playground`.
- Keep Prisma schema in `prisma/schema.prisma`.
- Keep migrations in `prisma/migrations`.
- Use `PrismaService` from `src/database/prisma.service.ts`.
- Do not create `new PrismaClient()` inside controllers or services.
- Do not create a PrismaClient per request.
- Do not manually return password fields from queries.
- Use `select` to control returned user fields.

Recommended user select:

```ts
{
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
}
```

---

## Environment Variables

The project should provide `.env.example` with:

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

Rules:

- Never commit real `.env` secrets.
- Keep `.env.example` safe and generic.
- `DATABASE_URL` is required for Prisma migration commands.
- Docker Compose should create the local MySQL database automatically.

---

## Docker MySQL

Local MySQL should be available through `docker-compose.yml`:

```yml
services:
  mysql:
    image: mysql:8.0
    container_name: playground_mysql
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: playground
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql

volumes:
  mysql_data:
```

Manual database creation SQL:

```sql
CREATE DATABASE IF NOT EXISTS playground
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

---

## Main Application Rules

`src/main.ts` must configure:

- Global prefix: `/api`
- CORS
- Global ValidationPipe
- Global response interceptor
- Global exception filter
- Port from environment variable

ValidationPipe should use:

```ts
new ValidationPipe({
  whitelist: true,
  forbidNonWhitelisted: true,
  transform: true,
  transformOptions: {
    enableImplicitConversion: true,
  },
});
```

---

## Users Module Rules

Required endpoints:

```txt
POST   /api/users
GET    /api/users
GET    /api/users/:id
PATCH  /api/users/:id
DELETE /api/users/:id
```

UsersService rules:

- `create` must check duplicate email.
- `create` must hash password.
- `findAll` must support pagination, keyword, role, and isActive.
- `findAll` must return `{ count, data, pageSize }`.
- `findOne` must throw NotFoundException if missing.
- `update` must check duplicate email when email changes.
- `update` must hash password when password changes.
- `remove` can use hard delete.
- No user API response may include password.

---

## Password Rules

Passwords must be hashed with bcryptjs or bcrypt.

Rules:

- Hash password when creating a user.
- Hash password when updating a password.
- Never return password in API responses.
- Never include password in user select objects.
- Never log raw passwords.

---

## Controller Rules

Controllers should:

- Handle request params, query, body, and route decorators.
- Delegate business logic to services.
- Avoid direct Prisma access.
- Avoid business-heavy logic.
- Return service results directly and let the global response interceptor wrap responses.

---

## Service Rules

Services should:

- Contain business logic.
- Access Prisma through PrismaService.
- Throw NestJS exceptions for business errors.
- Use Prisma select to avoid leaking sensitive fields.
- Keep methods small and readable.
- Use transactions when multiple related database writes must succeed or fail together.

---

## Response Interceptor Rules

The global response interceptor must wrap successful results as:

```ts
{
  code: 0,
  data,
  msg: 'success',
}
```

Do not add extra fields.

Do not wrap errors here. Errors are handled by the global exception filter.

---

## Exception Filter Rules

The global exception filter must return:

```ts
{
  code,
  data: null,
  msg,
}
```

For unknown errors, return:

```json
{
  "code": 500,
  "data": null,
  "msg": "服务器内部错误"
}
```

Avoid exposing stack traces or internal database details in API responses.

---

## Package Scripts

Keep useful scripts in `package.json`:

```json
{
  "start": "nest start",
  "start:dev": "nest start --watch",
  "build": "nest build",
  "format": "prettier --write \"src/**/*.ts\" \"test/**/*.ts\"",
  "lint": "eslint \"{src,apps,libs,test}/**/*.ts\" --fix",
  "prisma:generate": "prisma generate",
  "prisma:migrate": "prisma migrate dev",
  "prisma:deploy": "prisma migrate deploy",
  "prisma:studio": "prisma studio",
  "prisma:reset": "prisma migrate reset"
}
```

---

## Common Commands

Install dependencies:

```bash
npm install
```

Copy environment file:

```bash
cp .env.example .env
```

Start MySQL:

```bash
docker compose up -d
```

Run Prisma migration:

```bash
npx prisma migrate dev --name init
```

Start development server:

```bash
npm run start:dev
```

Open Prisma Studio:

```bash
npm run prisma:studio
```

Build project:

```bash
npm run build
```

---

## Security Rules

Never expose:

- Raw passwords
- Password hashes
- `.env` secrets
- Database connection passwords
- Stack traces in API responses
- Internal Prisma error details in user-facing messages

Always:

- Hash passwords before saving.
- Validate input through DTOs.
- Use `select` to avoid returning password.
- Keep `.env` out of Git.
- Keep `.env.example` generic.

---

## Do Not Change Without Explicit Request

Do not change these project contracts unless explicitly requested:

- Response field `msg`
- Response field `code`
- Response field `data`
- Pagination shape `{ count, data, pageSize }`
- API prefix `/api`
- ORM choice: Prisma
- Database choice: MySQL
- Database name: `playground`
- Users module behavior
- Password exclusion from responses
