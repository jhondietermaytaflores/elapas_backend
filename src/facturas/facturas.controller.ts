import { Controller, Get, Post, Body, Param, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { FacturasService } from './facturas.service';
import { GenerarFacturaDto } from './dto/generar-factura.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';

@ApiTags('Facturación y Deudas')
@ApiBearerAuth('access-token')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('facturas')
export class FacturasController {
  constructor(private readonly facturasService: FacturasService) {}

  @ApiOperation({ summary: 'Ejecutar el motor de cálculo tarifario mensual (Admin)' })
  @Roles('ADMIN')
  @Post('generar')
  generarFactura(@Body() dto: GenerarFacturaDto) {
    return this.facturasService.generarFacturaMensual(dto);
  }

  @ApiOperation({ summary: 'Consultar facturas pendientes de pago de un usuario' })
  @ApiParam({ name: 'ci', description: 'Carnet de Identidad del ciudadano', example: '1234567' })
  @Roles('CIUDADANO', 'ADMIN')
  @Get('usuario/:ci/deudas')
  obtenerDeudas(@Param('ci') ci: string, @Request() req: any) {
    if (req.user.rol === 'CIUDADANO' && req.user.ci !== ci) {
      throw new ForbiddenException('No tienes permiso para ver las deudas de otro usuario.');
    }
    return this.facturasService.obtenerDeudas(ci);
  }

  @ApiOperation({ summary: 'Obtener historial de consumo (m3) para gráficos' })
  @ApiParam({ name: 'ci', description: 'Carnet de Identidad del ciudadano', example: '1234567' })
  @Roles('CIUDADANO', 'ADMIN')
  @Get('usuario/:ci/historial')
  obtenerHistorial(@Param('ci') ci: string, @Request() req: any) {
    if (req.user.rol === 'CIUDADANO' && req.user.ci !== ci) {
      throw new ForbiddenException('No tienes permiso para ver el historial de otro usuario.');
    }
    return this.facturasService.obtenerHistorial(ci);
  }
}