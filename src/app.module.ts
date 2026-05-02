import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { LecturasModule } from './lecturas/lecturas.module';
import { CortesModule } from './cortes/cortes.module';
import { FacturasModule } from './facturas/facturas.module';
import { PagosModule } from './pagos/pagos.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    PrismaModule, // Base de datos global
    UsuariosModule, // Catastro
    LecturasModule, // Módulo B
    CortesModule,   // Módulo B y D
    FacturasModule, // Módulo A y C
    PagosModule,    // Módulo C
    DashboardModule, AuthModule // Módulo D
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}