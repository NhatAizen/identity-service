import { Inject, Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Pool } from 'pg';
import * as bcrypt from 'bcryptjs';
import { LoginRequest } from '../dto/LoginRequest';
import { RegisterRequest } from '../dto/RegisterRequest';
import { ChangePasswordRequest } from '../dto/ChangePasswordRequest';
import { AuthResponse } from '../dto/AuthResponse';

@Injectable()
export class AuthService {
  private pool: Pool;

  constructor(@Inject(JwtService) private readonly jwtService: JwtService) {
    // Tự động loại bỏ tham số ?sslmode=require nếu có trong .env để tránh xung đột SSL với Aiven
    const dbUrl = (process.env.DATABASE_URL || '').split('?')[0];

    this.pool = new Pool({
      connectionString: dbUrl,
      ssl: { rejectUnauthorized: false },
    });
  }

  async register(dto: RegisterRequest): Promise<AuthResponse> {
    try {
      const hashed = await bcrypt.hash(dto.password, 10);
      const result = await this.pool.query(
        'INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email',
        [dto.email, hashed]
      );
      const user = result.rows[0];
      return {
        message: 'Đăng ký thành công',
        user: { id: Number(user.id), email: user.email },
      };
    } catch (err: any) {
      // Nếu trùng email (mã lỗi 23505 trong PostgreSQL)
      if (err.code === '23505') {
        throw new BadRequestException('Email này đã được đăng ký rồi');
      }
      // In ra lỗi thật sự từ hệ thống/DB để dễ kiểm tra
      throw new BadRequestException(err.message || 'Lỗi kết nối Database');
    }
  }

  async login(dto: LoginRequest): Promise<AuthResponse> {
    try {
      const result = await this.pool.query('SELECT * FROM users WHERE email = $1', [dto.email]);
      const user = result.rows[0];

      if (!user || !(await bcrypt.compare(dto.password, user.password))) {
        throw new UnauthorizedException('Sai email hoặc mật khẩu');
      }

      const token = await this.jwtService.signAsync({ sub: user.id, email: user.email });
      await this.pool.query('UPDATE users SET token = $1 WHERE id = $2', [token, user.id]);

      return {
        message: 'Đăng nhập thành công',
        token,
        user: { id: Number(user.id), email: user.email },
      };
    } catch (err: any) {
      if (err instanceof UnauthorizedException) throw err;
      throw new BadRequestException(err.message || 'Lỗi đăng nhập');
    }
  }

  async isTokenActive(userId: string | number, token: string): Promise<boolean> {
    const result = await this.pool.query(
      'SELECT 1 FROM users WHERE id = $1 AND token = $2',
      [userId, token],
    );
    return result.rowCount === 1;
  }

  async logout(userId: string | number): Promise<AuthResponse> {
    await this.pool.query('UPDATE users SET token = NULL WHERE id = $1', [userId]);
    return { message: 'Đăng xuất thành công' };
  }

  async changePassword(
    userId: string | number,
    dto: ChangePasswordRequest,
  ): Promise<AuthResponse> {
    const result = await this.pool.query(
      'SELECT password FROM users WHERE id = $1',
      [userId],
    );
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(dto.oldPassword, user.password))) {
      throw new UnauthorizedException('Mật khẩu hiện tại không chính xác');
    }

    const hashed = await bcrypt.hash(dto.newPassword, 10);
    await this.pool.query(
      'UPDATE users SET password = $1, token = NULL WHERE id = $2',
      [hashed, userId],
    );
    return { message: 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.' };
  }
}
