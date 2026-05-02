import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GenerarPagoDto } from './dto/generar-pago.dto';
// Importamos randomUUID nativo de Node para simular el ID de la pasarela
import { randomUUID } from 'crypto'; 

@Injectable()
export class PagosService {
  constructor(private readonly prisma: PrismaService) {}

  // 1. Endpoint que consume el Frontend para mostrar el QR al usuario
  async generarQrSimple(dto: GenerarPagoDto) {
    const factura = await this.prisma.factura.findUnique({
      where: { id: dto.facturaId }
    });

    if (!factura) {
      throw new NotFoundException('La factura no existe.');
    }

    if (factura.estado === 'PAGADA') {
      throw new BadRequestException('Esta factura ya se encuentra pagada.');
    }

    // Simulamos la llamada a la API del Banco (QR Simple Bolivia)
    const qrReferencia = randomUUID(); // El código único que nos daría el banco
    const stringQR = `000201010211...SIMULACION...${qrReferencia}...53030685802BO...`; // Cadena típica de QR EMVCo

    // Registramos la intención de pago en nuestra base de datos
    const pago = await this.prisma.pago.create({
      data: {
        facturaId: factura.id,
        montoPagado: factura.montoTotal,
        metodo: 'QR_SIMPLE',
        qrReferencia: qrReferencia,
        estado: 'PENDIENTE',
      }
    });

    return {
      message: 'QR generado exitosamente',
      qrReferencia: pago.qrReferencia,
      qrString: stringQR, // El frontend usará una librería (ej. qrcode.react) para renderizar este string como imagen
      monto: pago.montoPagado
    };
  }

  // 2. Webhook: El endpoint que el Banco llama cuando el cliente escanea y paga
  async confirmarPagoQr(qrReferencia: string) {
    const pago = await this.prisma.pago.findFirst({
      where: { qrReferencia, estado: 'PENDIENTE' }
    });

    if (!pago) {
      throw new NotFoundException('Pago no encontrado o ya procesado.');
    }

    // Transacción de Prisma: Actualizamos el Pago y la Factura al mismo tiempo
    // Si una falla, se cancela la otra (Principio ACID)
    await this.prisma.$transaction([
      this.prisma.pago.update({
        where: { id: pago.id },
        data: { estado: 'COMPLETADO', fechaPago: new Date() }
      }),
      this.prisma.factura.update({
        where: { id: pago.facturaId },
        data: { estado: 'PAGADA' }
      })
    ]);

    return { message: 'Pago confirmado y factura actualizada exitosamente.' };
  }
}