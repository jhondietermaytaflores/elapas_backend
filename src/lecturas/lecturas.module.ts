import { Module } from '@nestjs/common';
import { LecturasService } from './lecturas.service';
import { LecturasController } from './lecturas.controller';

@Module({
  controllers: [LecturasController],
  providers: [LecturasService],
  exports: [LecturasService], // Lo exportamos por si otro módulo necesita leer lecturas
})
export class LecturasModule {}