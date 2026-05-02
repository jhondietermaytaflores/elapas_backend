import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { GenerarFacturaDto } from './dto/generar-factura.dto';

@Injectable()
export class FacturasService {
  constructor(private readonly prisma: PrismaService) {}

  // ====================================================================
  // MOTOR DE CÁLCULO TARIFARIO (Reglas 2021 actualizadas a 2026)
  // ====================================================================
  private calcularMonto(categoria: string, consumoM3: number): number {
    let total = 0;
    let restante = consumoM3;

    switch (categoria) {
      case 'SOLIDARIA':
        total = 11.93; // Cargo fijo
        // Regla 2026: Sin cambios para consumos de 0 a 10 (protegida)
        if (restante > 0) {
          const bloque1 = Math.min(restante, 10);
          total += bloque1 * 1.243;
          restante -= bloque1;
        }
        // A partir de 11m3, pierde el beneficio solidario masivo (penalización)
        if (restante > 0) total += restante * 4.663; 
        break;

      case 'DOMESTICA':
        total = 20.82; // Cargo fijo
        if (restante > 0) { const b1 = Math.min(restante, 10); total += b1 * 2.241; restante -= b1; }
        if (restante > 0) { const b2 = Math.min(restante, 10); total += b2 * 4.663; restante -= b2; }
        if (restante > 0) { const b3 = Math.min(restante, 10); total += b3 * 6.789; restante -= b3; }
        if (restante > 0) { total += restante * 13.307; } // Simplificación para el exceso
        break;

      case 'COMERCIAL':
        // Regla 2026: Base reducida de 103.54 a ~88 Bs
        total = 88.00; 
        let subtotalBloques = 0;
        if (restante > 0) { const b1 = Math.min(restante, 10); subtotalBloques += b1 * 18.117; restante -= b1; }
        if (restante > 0) { subtotalBloques += restante * 21.564; }
        // Regla 2026: Reducción del 15% al 20% (aplicamos 15% de descuento al consumo)
        total += subtotalBloques * 0.85; 
        break;

      case 'EDIFICIO':
        total = 20.82; // Base
        if (restante > 0) total += restante * 13.307; // Tarifa plana edificios
        // Regla 2026: Reducción de hasta un 50% si cumplen normativa
        total = total * 0.50; 
        break;

      default:
        throw new BadRequestException('Categoría tarifaria no reconocida.');
    }

    // Redondear a 2 decimales
    return Math.round(total * 100) / 100;
  }

  // ====================================================================
  // ENDPOINTS PARA LOS CLIENTES (App Móvil y Web)
  // ====================================================================

  async generarFacturaMensual(dto: GenerarFacturaDto) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: dto.usuarioId },
      include: { medidores: { include: { lecturas: { orderBy: { fecha: 'desc' }, take: 2 } } } }
    });

    if (!usuario) throw new NotFoundException('Usuario no encontrado.');

    const medidor = usuario.medidores[0];
    if (!medidor || medidor.lecturas.length === 0) {
      throw new BadRequestException('El usuario no tiene medidor o carece de lecturas registradas.');
    }

    // Lógica para calcular el consumo: Lectura Actual - Lectura Anterior
    const lecturaActual = Number(medidor.lecturas[0].valor);
    const lecturaAnterior = medidor.lecturas[1] ? Number(medidor.lecturas[1].valor) : 0;
    const consumoM3 = Math.max(0, lecturaActual - lecturaAnterior); // Evitar negativos

    const montoTotal = this.calcularMonto(usuario.categoria, consumoM3);

    // Fecha de vencimiento: 30 días a partir de hoy
    const fechaVencimiento = new Date();
    fechaVencimiento.setDate(fechaVencimiento.getDate() + 30);

    return this.prisma.factura.create({
      data: {
        usuarioId: usuario.id,
        periodo: dto.periodo,
        consumoM3,
        montoTotal,
        fechaVencimiento,
        estado: 'PENDIENTE',
      }
    });
  }

  async obtenerDeudas(ci: string) {
    const usuario = await this.prisma.usuario.findUnique({ where: { ci } });
    if (!usuario) throw new NotFoundException('Usuario no existe.');

    return this.prisma.factura.findMany({
      where: { usuarioId: usuario.id, estado: 'PENDIENTE' },
      orderBy: { fechaEmision: 'asc' }
    });
  }

  async obtenerHistorial(ci: string) {
    const usuario = await this.prisma.usuario.findUnique({ where: { ci } });
    if (!usuario) throw new NotFoundException('Usuario no existe.');

    return this.prisma.factura.findMany({
      where: { usuarioId: usuario.id, estado: { in: ['PAGADA', 'PENDIENTE'] } },
      select: { periodo: true, consumoM3: true, montoTotal: true },
      orderBy: { periodo: 'desc' },
      take: 12 // Últimos 12 meses
    });
  }
}