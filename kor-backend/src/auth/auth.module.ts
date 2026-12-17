import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/user.entity.js';
import { AccessLog } from './access-log.entity.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { CaptchaService } from './captcha.service.js';
import { MailService } from './mail.service.js';
import { RecaptchaService } from './recaptcha.service.js';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([User, AccessLog]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: 3600 },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, CaptchaService, RecaptchaService, MailService],
  exports: [JwtModule],
})
export class AuthModule {}
