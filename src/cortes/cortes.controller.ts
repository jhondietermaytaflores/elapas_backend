import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { CortesService } from './cortes.service';
import { CreateCorteDto } from './dto/create-corte.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Trabajo de Campo (Técnicos)')
@ApiBearerAuth('access-token')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('TECNICO', 'ADMIN')
@Controller('cortes')
export class CortesController {
  constructor(private readonly cortesService: CortesService) {}

  @ApiOperation({ summary: 'Registrar la ejecución física de un corte por mora' })
  @Post()
  create(@Body() createCorteDto: CreateCorteDto) {
    return this.cortesService.create(createCorteDto);
  }
}