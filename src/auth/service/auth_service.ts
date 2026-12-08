import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { Pool } from 'pg';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { AuthDto } from '../dto/auth_dto';

@Injectable()
export class AuthService {
  private pool: Pool;

  constructor() {
    // Tự động loại bỏ tham số ?sslmode=require nếu có trong .env để tránh xung đột SSL với Aiven
    const dbUrl = (process.env.DATABASE_URL || '').split('?')[0];

    this.pool = new Pool({
      connectionString: dbUrl,
      ssl: { rejectUnauthorized: false },
    });
  }

  async register(dto: AuthDto) {
    try {
      const hashed = await bcrypt.hash(dto.password, 10);
      const result = await this.pool.query(
        'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email',
        [dto.email, hashed]
      );
      return { message: 'Đăng ký thành công', user: result.rows[0] };
    } catch (err: any) {
      // Nếu trùng email (mã lỗi 23505 trong PostgreSQL)
      if (err.code === '23505') {
        throw new BadRequestException('Email này đã được đăng ký rồi');
      }
      // In ra lỗi thật sự từ hệ thống/DB để dễ kiểm tra
      throw new BadRequestException(err.message || 'Lỗi kết nối Database');
    }
  }

  async login(dto: AuthDto) {
    try {
      const result = await this.pool.query('SELECT * FROM users WHERE email = $1', [dto.email]);
      const user = result.rows[0];

      if (!user || !(await bcrypt.compare(dto.password, user.password))) {
        throw new UnauthorizedException('Sai email hoặc mật khẩu');
      }

      const token = crypto.randomBytes(32).toString('hex');
      await this.pool.query('UPDATE users SET token = $1 WHERE id = $2', [token, user.id]);

      return {
        message: 'Đăng nhập thành công',
        token,
        user: { id: user.id, email: user.email },
      };
    } catch (err: any) {
      if (err instanceof UnauthorizedException) throw err;
      throw new BadRequestException(err.message || 'Lỗi đăng nhập');
    }
  }
}
