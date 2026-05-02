import { Controller, Post, Body, Param, Patch, UseGuards } from '@nestjs/common';
import { PagosService } from './pagos.service';
import { GenerarPagoDto } from './dto/generar-pago.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';

@ApiTags('Pasarela de Pagos (QR)')
@Controller('pagos')
export class PagosController {
  constructor(private readonly pagosService: PagosService) {}

  @ApiOperation({ summary: 'Generar la intención de pago QR para una factura' })
  @ApiBearerAuth('access-token')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('CIUDADANO', 'ADMIN')
  @Post('qr')
  generarQrSimple(@Body() dto: GenerarPagoDto) {
    return this.pagosService.generarQrSimple(dto);
  }

  @ApiOperation({ summary: 'Webhook del Banco: Confirma que el dinero ingresó (Ruta Pública)' })
  @ApiParam({ name: 'qrReferencia', description: 'El código único de la transacción generado por la pasarela' })
  @Patch('webhook/:qrReferencia')
  confirmarPagoQr(@Param('qrReferencia') qrReferencia: string) {
    return this.pagosService.confirmarPagoQr(qrReferencia);
  }
}