import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(ci: string, pass: string) {
    const usuario = await this.prisma.usuario.findUnique({ where: { ci } });
    
    // Verificamos si existe y si la contraseña coincide
    if (!usuario || !(await bcrypt.compare(pass, usuario.password))) {
      throw new UnauthorizedException('Carnet o contraseña incorrectos');
    }

    // Firmamos el Token con los datos esenciales (Payload)
    const payload = { sub: usuario.id, ci: usuario.ci, rol: usuario.rol };
    
    return {
      access_token: this.jwtService.sign(payload),
      usuario: { nombre: usuario.nombre, rol: usuario.rol }
    };
  }
}