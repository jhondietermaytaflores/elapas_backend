import { Module } from '@nestjs/common';
import { CortesService } from './cortes.service';
import { CortesController } from './cortes.controller';

@Module({
  controllers: [CortesController],
  providers: [CortesService],
})
export class CortesModule {}