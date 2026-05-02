import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLecturaDto } from './dto/create-lectura.dto';

@Injectable()
export class LecturasService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createLecturaDto: CreateLecturaDto) {
    // 1. Validar la existencia y estado del medidor
    const medidor = await this.prisma.medidor.findUnique({
      where: { id: createLecturaDto.medidorId },
    });

    if (!medidor) {
      throw new NotFoundException(`El medidor con ID ${createLecturaDto.medidorId} no existe en el catastro.`);
    }

    if (!medidor.activo) {
      throw new BadRequestException('No se pueden registrar lecturas en un medidor inactivo.');
    }

    // 2. Insertar la lectura en la base de datos
    const nuevaLectura = await this.prisma.lectura.create({
      data: {
        medidorId: createLecturaDto.medidorId,
        valor: createLecturaDto.valor,
        latitud: createLecturaDto.latitud,
        longitud: createLecturaDto.longitud,
        fotoEvidencia: createLecturaDto.fotoEvidencia,
      },
    });

    return {
      message: 'Lectura registrada correctamente por el brigadista.',
      data: nuevaLectura,
    };
  }

  // Opcional: Para que el administrador vea las lecturas de hoy
  async findAll() {
    return this.prisma.lectura.findMany({
      orderBy: { fecha: 'desc' },
      take: 50, // Paginación básica para no saturar
      include: {
        medidor: {
          include: { usuario: true }
        }
      }
    });
  }
}