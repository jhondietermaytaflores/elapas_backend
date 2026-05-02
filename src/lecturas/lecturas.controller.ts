import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import { LecturasService } from './lecturas.service';
import { CreateLecturaDto } from './dto/create-lectura.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard'; // Ajusté la ruta relativa
import { Roles } from '../auth/roles.decorator';

@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('TECNICO', 'ADMIN') // Protege toda la clase
@Controller('lecturas')
export class LecturasController {
  constructor(private readonly lecturasService: LecturasService) {}

  @Post()
  create(@Body() createLecturaDto: CreateLecturaDto) {
    return this.lecturasService.create(createLecturaDto);
  }

  @Get()
  findAll() {
    return this.lecturasService.findAll();
  }
}