import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Iniciar sesión para obtener el Token JWT' })
  @ApiBody({ 
    schema: { 
      type: 'object', 
      properties: { 
        ci: { type: 'string', example: '1234567' }, 
        password: { type: 'string', example: 'MiClaveSegura123' } 
      } 
    } 
  })
  @Post('login')
  login(@Body() body: any) {
    return this.authService.login(body.ci, body.password);
  }
}