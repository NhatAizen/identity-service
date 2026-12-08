# Identity Service

Dịch vụ Backend xác thực người dùng (Đăng ký & Đăng nhập) được xây dựng bằng **NestJS**, **TypeScript** và kết nối cơ sở dữ liệu đám mây **Aiven PostgreSQL**.

## Công nghệ sử dụng

* **Framework:** NestJS (Node.js)
* **Ngôn ngữ:** TypeScript (chạy qua `tsx`)
* **Database:** PostgreSQL (Cloud trên Aiven)
* **Driver & Bảo mật:** `pg` (node-postgres), `bcryptjs` (mã hóa mật khẩu), `crypto` (tạo session token)

---

## Cấu trúc thư mục

```text
identity-service/
├── src/
│   ├── auth_controller.ts   # Định nghĩa các endpoints API (/auth/register, /auth/login)
│   ├── auth_dto.ts          # Định nghĩa khuôn mẫu dữ liệu đầu vào (DTO)
│   ├── auth_service.ts      # Xử lý logic nghiệp vụ, băm mật khẩu và truy vấn PostgreSQL
│   └── main.ts              # Điểm khởi chạy ứng dụng NestJS
├── .env                     # Cấu hình biến môi trường (PORT, DATABASE_URL)
├── package.json             # Danh sách thư viện và scripts của dự án
└── tsconfig.json            # Cấu hình trình biên dịch TypeScript
```

---

## Hướng dẫn cài đặt và chạy dự án

### 1. Cài đặt thư viện
```bash
npm install
```

### 2. Cấu hình Database (Aiven PostgreSQL)
1. Truy cập SQL Editor trên **Aiven Console** và chạy câu lệnh sau để khởi tạo bảng `users`:
   ```sql
   CREATE TABLE users (
     id SERIAL PRIMARY KEY,
     email VARCHAR(255) UNIQUE NOT NULL,
     password VARCHAR(255) NOT NULL,
     token VARCHAR(255)
   );
   ```
2. Tạo file `.env` ở thư mục gốc và điền chuỗi kết nối (Service URI) từ Aiven:
   ```env
   PORT=3000
   DATABASE_URL="postgres://avnadmin:MAT_KHAU@https://aivencloud.com"
   ```

### 3. Khởi chạy Server
```bash
npx tsx src/main.ts
```
Server sẽ khởi động tại địa chỉ: `http://localhost:3000`

---

## Tài liệu API

### 1. Đăng ký tài khoản
* **Method:** `POST`
* **Endpoint:** `/auth/register`
* **Body (JSON):**
  ```json
  {
    "email": "admin@gmail.com",
    "password": "123"
  }
  ```
* **Phản hồi thành công (`201 Created`):**
  ```json
  {
    "message": "Đăng ký thành công",
    "user": {
      "id": 1,
      "email": "admin@gmail.com"
    }
  }
  ```

### 2. Đăng nhập
* **Method:** `POST`
* **Endpoint:** `/auth/login`
* **Body (JSON):**
  ```json
  {
    "email": "admin@gmail.com",
    "password": "123"
  }
  ```
* **Phản hồi thành công (`201 Created`):**
  ```json
  {
    "message": "Đăng nhập thành công",
    "token": "a1b2c3d4e5f6...",
    "user": {
      "id": 1,
      "email": "admin@gmail.com"
    }
  }
  ```
