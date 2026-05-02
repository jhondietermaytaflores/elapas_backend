import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';

@ApiTags('Dashboard Administrativo (KPIs)')
@ApiBearerAuth('access-token')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('ADMIN')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @ApiOperation({ summary: 'Obtener el total recaudado por día y distrito' })
  @ApiQuery({ name: 'fecha', required: false, description: 'Filtro por fecha (YYYY-MM-DD)', example: '2026-04-21' })
  @ApiQuery({ name: 'distrito', required: false, description: 'Filtro por número de distrito (1-5)', example: '3' })
  @Get('recaudacion')
  obtenerRecaudacion(@Query('fecha') fecha?: string, @Query('distrito') distrito?: string) {
    return this.dashboardService.obtenerRecaudacion(fecha, distrito);
  }

  @ApiOperation({ summary: 'Obtener la lista y ubicación GPS de cortes activos' })
  @ApiQuery({ name: 'distrito', required: false, description: 'Filtro por número de distrito (1-5)', example: '1' })
  @Get('cortes')
  obtenerCortesActivos(@Query('distrito') distrito?: string) {
    return this.dashboardService.obtenerCortesActivos(distrito);
  }
}