import 'reflect-metadata';
import * as dotenv from 'dotenv';
dotenv.config();

import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AuthController } from './auth/controller/auth_controller';
import { AuthService } from './auth/service/auth_service';

@Module({
  controllers: [AuthController],
  providers: [AuthService],
})
class AppModule {}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Server đang chạy tại http://localhost:${port}`);
}
bootstrap();
