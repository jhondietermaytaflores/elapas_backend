import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'ELAPAS_SECRET_KEY_2026',
    });
  }

  async validate(payload: any) {
    // Lo que retornes aquí se inyectará en 'req.user' en tus controladores
    return { userId: payload.sub, ci: payload.ci, rol: payload.rol };
  }
}