import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsuariosService {
  constructor(private readonly prisma: PrismaService) {}

  // POST: Crear Usuario y su Medidor
 async create(dto: CreateUsuarioDto) {
    // 1. Verificamos que el CI no esté duplicado
    const usuarioExistente = await this.prisma.usuario.findUnique({
      where: { ci: dto.ci },
    });

    if (usuarioExistente) {
      throw new ConflictException(`Ya existe un usuario registrado con el CI: ${dto.ci}`);
    }

    // 2. Verificamos que el medidor no esté en uso en otra casa
    const medidorExistente = await this.prisma.medidor.findUnique({
      where: { numeroSerie: dto.numeroSerieMedidor },
    });

    if (medidorExistente) {
      throw new ConflictException(`El medidor ${dto.numeroSerieMedidor} ya está registrado en el sistema.`);
    }

    // 3. Encriptamos la contraseña
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // 4. Transacción: Creamos el usuario (con seguridad) y su medidor anidado
    const nuevoUsuario = await this.prisma.usuario.create({
      data: {
        nombre: dto.nombre,
        ci: dto.ci,
        password: hashedPassword, // Guardamos la contraseña encriptada
        rol: dto.rol,             // Asignamos el rol (ADMIN, TECNICO, CIUDADANO)
        categoria: dto.categoria,
        direccion: dto.direccion,
        distrito: dto.distrito,
        medidores: {
          create: {
            numeroSerie: dto.numeroSerieMedidor,
            activo: true,
          },
        },
      },
      // Le decimos a Prisma que nos devuelva al usuario con su medidor recién creado
      include: {
        medidores: true,
      },
    });

    // 5. Seguridad: Extraemos la contraseña para NO enviarla en la respuesta HTTP
    const { password, ...usuarioSinPassword } = nuevoUsuario;

    return {
      message: 'Usuario y medidor registrados exitosamente en el catastro.',
      data: usuarioSinPassword,
    };
  }

  // GET: Obtener todos los usuarios (Para el panel de administración)
  async findAll() {
    return this.prisma.usuario.findMany({
      include: {
        medidores: true,
      },
      orderBy: { id: 'desc' },
    });
  }

  // GET: Obtener un usuario específico por su CI
  async findOneByCi(ci: string) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { ci },
      include: {
        medidores: true,
        facturas: {
          orderBy: { fechaEmision: 'desc' },
          take: 5, // Traemos solo las últimas 5 facturas
        },
      },
    });

    if (!usuario) {
      throw new NotFoundException(`No se encontró al usuario con CI: ${ci}`);
    }

    return usuario;
  }


 async update(id: number, dto: any) {
  // 1. Extraemos los campos que no pertenecen directamente a la tabla Usuario
  const { numeroSerieMedidor, password, ...datosUsuario } = dto;
  
  const dataToUpdate: any = { ...datosUsuario };

  // 2. Si el password no está vacío, lo encriptamos
  if (password && password.trim() !== "") {
    dataToUpdate.password = await bcrypt.hash(password, 10);
  } else {
    // Si viene vacío, eliminamos la propiedad para que Prisma no intente guardarla
    delete dataToUpdate.password;
  }

  // 3. Manejamos la actualización del medidor (Relación)
  if (numeroSerieMedidor) {
    dataToUpdate.medidores = {
      updateMany: {
        where: { activo: true }, // Buscamos el medidor que el usuario tiene activo
        data: { numeroSerie: numeroSerieMedidor }
      }
    };
  }

  try {
    const usuarioActualizado = await this.prisma.usuario.update({
      where: { id },
      data: dataToUpdate,
      include: { medidores: true }
    });

    // Quitamos el password de la respuesta por seguridad
    const { password: _, ...resultado } = usuarioActualizado;
    return resultado;

  } catch (error) {
    console.error(error);
    throw new NotFoundException(`Error al actualizar: El usuario con ID ${id} no existe o los datos son inválidos.`);
  }
}

  // DELETE: Eliminar (O baja lógica)
  async remove(id: number) {
    try {
      // Opción A: Eliminación física
      return await this.prisma.usuario.delete({ where: { id } });

      /* Opción B: Si prefieres BAJA LÓGICA (recomendado para historial):
      return await this.prisma.usuario.update({
        where: { id },
        data: { rol: 'INACTIVO' } // O un campo 'activo: false' si lo tienes en el esquema
      });
      */
    } catch (error) {
      throw new NotFoundException(`El usuario con ID ${id} no existe o no pudo ser eliminado`);
    }
  }

}