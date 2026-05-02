import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const rolesPermitidos = this.reflector.get<string[]>('roles', context.getHandler());
    if (!rolesPermitidos) {
      return true; // Si la ruta no tiene el decorador @Roles, la dejamos pasar
    }
    const request = context.switchToHttp().getRequest();
    const user = request.user; // Este user viene del JwtStrategy

    return rolesPermitidos.includes(user.rol);
  }
}