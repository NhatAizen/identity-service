import {
  Body,
  Controller,
  Get,
  Inject,
  Patch,
  Post,
  Req,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import type { Request } from 'express';
import { AuthService } from '../service/auth_service';
import { LoginRequest } from '../dto/LoginRequest';
import { RegisterRequest } from '../dto/RegisterRequest';
import { ChangePasswordRequest } from '../dto/ChangePasswordRequest';
import { AuthResponse } from '../dto/AuthResponse';
import { AuthGuard } from '../guard/auth_guard';

type AuthenticatedRequest = Request & {
  user: { sub: string | number; email: string };
};

@Controller('auth')
export class AuthController {
  constructor(
    @Inject(AuthService) private readonly authService: AuthService,
  ) {}

  @Post('register')
  register(
    @Body(new ValidationPipe({ expectedType: RegisterRequest, whitelist: true }))
    dto: RegisterRequest,
  ): Promise<AuthResponse> {
    return this.authService.register(dto);
  }

  @Post('login')
  login(
    @Body(new ValidationPipe({ expectedType: LoginRequest, whitelist: true }))
    dto: LoginRequest,
  ): Promise<AuthResponse> {
    return this.authService.login(dto);
  }

  @UseGuards(AuthGuard)
  @Post('logout')
  logout(@Req() request: AuthenticatedRequest): Promise<AuthResponse> {
    return this.authService.logout(request.user.sub);
  }

  @UseGuards(AuthGuard)
  @Get('me')
  async me(@Req() request: AuthenticatedRequest): Promise<AuthResponse> {
    return {
      message: 'Lấy thông tin user thành công',
      user: { id: Number(request.user.sub), email: request.user.email },
    };
  }

  @UseGuards(AuthGuard)
  @Patch('change-password')
  changePassword(
    @Req() request: AuthenticatedRequest,
    @Body(
      new ValidationPipe({
        expectedType: ChangePasswordRequest,
        whitelist: true,
      }),
    )
    dto: ChangePasswordRequest,
  ): Promise<AuthResponse> {
    return this.authService.changePassword(request.user.sub, dto);
  }
}
