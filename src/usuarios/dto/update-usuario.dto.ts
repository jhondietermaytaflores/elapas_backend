import { PartialType } from '@nestjs/swagger';
import { CreateUsuarioDto } from './create-usuario.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

/**
 * PartialType toma todas las validaciones de CreateUsuarioDto 
 * y las marca como opcionales (@IsOptional).
 */
export class UpdateUsuarioDto extends PartialType(CreateUsuarioDto) {
  
  // Sobrescribimos el password para asegurar que sea opcional y validado si se envía
  @ApiProperty({ 
    description: 'Nueva contraseña (opcional)', 
    example: 'NuevaClave2026',
    required: false 
  })
  @IsOptional()
  @IsString()
  @MinLength(6, { message: 'La nueva contraseña debe tener al menos 6 caracteres' })
  password?: string;
}