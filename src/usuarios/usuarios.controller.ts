import { Controller, Get, Post, Body, Param, UseGuards, Patch, Delete } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { UpdateUsuarioDto } from './dto/update-usuario.dto'; // Debes crear este DTO

@ApiTags('Catastro (Usuarios y Medidores)')
@ApiBearerAuth('access-token')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('ADMIN')
@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  @ApiOperation({ summary: 'Registrar un nuevo ciudadano y asignarle un medidor' })
  @Post()
  create(@Body() createUsuarioDto: CreateUsuarioDto) {
    return this.usuariosService.create(createUsuarioDto);
  }

  @ApiOperation({ summary: 'Obtener la lista completa de usuarios (Catastro)' })
  @Get()
  findAll() {
    return this.usuariosService.findAll();
  }

  @ApiOperation({ summary: 'Buscar un usuario específico por su CI' })
  @ApiParam({ name: 'ci', description: 'Carnet de Identidad del ciudadano', example: '1234567' })
  @Get(':ci')
  findOneByCi(@Param('ci') ci: string) {
    return this.usuariosService.findOneByCi(ci);
  }

  @ApiOperation({ summary: 'Actualizar datos de un usuario por su ID' })
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUsuarioDto: any) { // Puedes usar un PartialType del CreateDto
    return this.usuariosService.update(+id, updateUsuarioDto);
  }

  @ApiOperation({ summary: 'Dar de baja (eliminar) un usuario' })
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usuariosService.remove(+id);
  }
}