import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCorteDto } from './dto/create-corte.dto';

@Injectable()
export class CortesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createCorteDto: CreateCorteDto) {
    // 1. Verificar si el usuario existe
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: createCorteDto.usuarioId },
      include: { facturas: true } // Traemos las facturas para validar deuda
    });

    if (!usuario) {
      throw new NotFoundException('El usuario no existe en el sistema.');
    }

    // 2. Validar que el usuario realmente tenga facturas vencidas
    const tieneDeuda = usuario.facturas.some(factura => factura.estado === 'VENCIDA');
    if (!tieneDeuda) {
      throw new BadRequestException('No se puede ejecutar un corte a un usuario sin facturas vencidas.');
    }

    // 3. Registrar el corte en la base de datos
    const nuevoCorte = await this.prisma.corte.create({
      data: {
        usuarioId: createCorteDto.usuarioId,
        fotoEvidencia: createCorteDto.fotoEvidencia,
        latitud: createCorteDto.latitud,
        longitud: createCorteDto.longitud,
        estado: 'ACTIVO',
      },
    });

    return {
      message: 'Corte de servicio registrado exitosamente.',
      data: nuevoCorte,
    };
  }
}