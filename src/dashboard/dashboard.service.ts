import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  // 1. KPI de Recaudación (Filtrable por fecha y distrito)
  async obtenerRecaudacion(fecha?: string, distrito?: string) {
    // Si no mandan fecha, usamos la fecha de hoy por defecto
    const targetDate = fecha ? new Date(fecha) : new Date();
    
    // Configuramos el inicio y fin del día para buscar en ese rango
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    // Construimos los filtros dinámicamente
    const whereClause: any = {
      estado: 'COMPLETADO',
      fechaPago: {
        gte: startOfDay,
        lte: endOfDay,
      },
    };

    // Si mandan un distrito, filtramos a través de la relación Pago -> Factura -> Usuario
    if (distrito) {
      whereClause.factura = {
        usuario: {
          distrito: parseInt(distrito, 10),
        },
      };
    }

    // Ejecutamos la suma directamente en la base de datos PostgreSQL
    const resultado = await this.prisma.pago.aggregate({
      _sum: {
        montoPagado: true,
      },
      where: whereClause,
    });

    // Contamos cuántas facturas se pagaron en total para ese filtro
    const totalTransacciones = await this.prisma.pago.count({
      where: whereClause,
    });

    return {
      fecha: startOfDay.toISOString().split('T')[0],
      distrito: distrito ? parseInt(distrito, 10) : 'Todos',
      totalRecaudadoBs: resultado._sum.montoPagado || 0,
      transacciones: totalTransacciones,
    };
  }

  // 2. Monitoreo de Cortes (Para graficar en un mapa)
  async obtenerCortesActivos(distrito?: string) {
    const whereClause: any = {
      estado: 'ACTIVO',
    };

    if (distrito) {
      whereClause.usuario = {
        distrito: parseInt(distrito, 10),
      };
    }

    const cortes = await this.prisma.corte.findMany({
      where: whereClause,
      include: {
        usuario: {
          select: { nombre: true, ci: true, direccion: true, distrito: true },
        },
      },
      orderBy: { fechaCorte: 'desc' },
    });

    return {
      totalCortesActivos: cortes.length,
      distritoFiltro: distrito || 'Todos',
      cortes,
    };
  }
}