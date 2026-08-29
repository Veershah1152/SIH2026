import { Body, Controller, Post } from '@nestjs/common'
import { IsEmail, IsIn, IsString, MinLength } from 'class-validator'
import { AuthService } from './auth.service'

class RegisterDto { @IsEmail() email!: string; @IsString() name!: string; @MinLength(8) password!: string; @IsIn(['FARMER','COOPERATIVE','INSPECTOR','GOVERNMENT']) role!: string }
class LoginDto { @IsEmail() email!: string; @MinLength(8) password!: string }
class RefreshDto { @IsString() refreshToken!: string }

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Post('register') register(@Body() dto: RegisterDto) { return this.auth.register(dto) }
  @Post('login') login(@Body() dto: LoginDto) { return this.auth.login(dto) }
  @Post('refresh') refresh(@Body() dto: RefreshDto) { return this.auth.refresh(dto.refreshToken) }
  @Post('logout') logout() { return { success: true } }
}
