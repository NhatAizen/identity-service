import { Controller, Post, Body, Inject } from '@nestjs/common';
import { AuthService } from '../service/auth_service';
import { AuthDto } from '../dto/auth_dto';

@Controller('auth')
export class AuthController {
  constructor(
    @Inject(AuthService) private readonly authService: AuthService
  ) {}

  @Post('register')
  register(@Body() dto: AuthDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  login(@Body() dto: AuthDto) {
    return this.authService.login(dto);
  }
}
