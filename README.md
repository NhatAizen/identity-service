# Identity Service

Dịch vụ xác thực người dùng bằng **NestJS**, **TypeScript** (`tsx`) và **Aiven PostgreSQL**.

## Công nghệ

- NestJS, chạy bằng `tsx`
- PostgreSQL qua `pg` (không dùng ORM)
- `bcryptjs` để băm mật khẩu
- `@nestjs/jwt` để tạo và xác minh JWT

## Cài đặt và chạy

```bash
npm install
```

Tạo `.env` ở thư mục gốc, điền Service URI từ Aiven và đặt secret JWT:

```env
PORT=3000
DATABASE_URL="postgres://avnadmin:MAT_KHAU@HOST:PORT/DEFAULTDB?sslmode=require"
JWT_SECRET="replace-with-a-long-random-secret"
```

Khởi chạy từ thư mục dự án:

```bash
npx tsx src/main.ts
```

Server mặc định chạy tại `http://localhost:3000`.

## Database Aiven

Bảng `users` cần có các cột `id`, `email`, `password`, `token`. Chỉ chạy lệnh tạo bảng trong SQL Editor của Aiven nếu bảng chưa tồn tại:

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  token TEXT
);
```

Nếu `users` đã tồn tại, không chạy lại `CREATE TABLE`. Nếu `token` đang là `VARCHAR(255)`, chạy riêng:

```sql
ALTER TABLE public.users ALTER COLUMN token TYPE TEXT;
```

Ứng dụng không tự tạo hoặc sửa schema.

## API

- `POST /auth/register` — đăng ký bằng `email`, `password`.
- `POST /auth/login` — đăng nhập và nhận JWT (hạn một ngày).
- `GET /auth/me` — lấy user hiện tại.
- `PATCH /auth/change-password` — đổi mật khẩu.
- `POST /auth/logout` — đăng xuất và thu hồi token.

Các route `/auth/me`, `/auth/change-password` và `/auth/logout` cần header `Authorization: Bearer <jwt>`. Email phải hợp lệ và mật khẩu tối thiểu 6 ký tự.
