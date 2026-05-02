import { IsString, IsNotEmpty, IsInt, Min, Max, IsIn, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUsuarioDto {
  @ApiProperty({ description: 'Nombre completo del ciudadano o razón social', example: 'Juan Pérez' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre completo es obligatorio' })
  nombre!: string;

  @ApiProperty({ description: 'Carnet de Identidad o NIT', example: '1234567' })
  @IsString()
  @IsNotEmpty({ message: 'El Carnet de Identidad es obligatorio' })
  ci!: string;

  @ApiProperty({ 
    description: 'Categoría tarifaria del inmueble', 
    enum: ['SOLIDARIA', 'DOMESTICA', 'COMERCIAL', 'EDIFICIO'],
    example: 'DOMESTICA' 
  })
  @IsString()
  @IsIn(['SOLIDARIA', 'DOMESTICA', 'COMERCIAL', 'EDIFICIO'], {
    message: 'Categoría inválida. Debe ser SOLIDARIA, DOMESTICA, COMERCIAL o EDIFICIO',
  })
  categoria!: string;

  @ApiProperty({ description: 'Dirección del inmueble en Sucre', example: 'Calle Calvo #123' })
  @IsString()
  @IsNotEmpty()
  direccion!: string;

  @ApiProperty({ description: 'Distrito municipal de ELAPAS (1 al 5)', example: 3, minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1, { message: 'El distrito mínimo es 1' })
  @Max(5, { message: 'El distrito máximo en Sucre es 5' })
  distrito!: number;

  @ApiProperty({ description: 'Número de serie físico del medidor a instalar', example: 'MED-2026-X89' })
  @IsString()
  @IsNotEmpty({ message: 'Se requiere el número de serie del medidor a instalar' })
  numeroSerieMedidor!: string;

  @ApiProperty({ description: 'Contraseña para el acceso al portal', example: 'MiClaveSegura123' })
  @IsString()
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  password!: string;

  @ApiProperty({ 
    description: 'Rol del usuario en el sistema', 
    enum: ['ADMIN', 'TECNICO', 'CIUDADANO'],
    example: 'CIUDADANO' 
  })
  @IsString()
  @IsIn(['ADMIN', 'TECNICO', 'CIUDADANO'])
  rol!: string;
}