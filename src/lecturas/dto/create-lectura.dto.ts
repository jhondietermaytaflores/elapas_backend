import { IsInt, IsNumber, IsOptional, IsString, IsUrl, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateLecturaDto {
  @ApiProperty({ description: 'ID interno del medidor', example: 1 })
  @IsInt({ message: 'El ID del medidor debe ser un número entero' })
  @Min(1)
  medidorId!: number;

  @ApiProperty({ description: 'Valor de la lectura en metros cúbicos (m3)', example: 15.5 })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El valor de la lectura debe ser un número válido' })
  @Min(0, { message: 'La lectura no puede ser negativa' })
  valor!: number;

  @ApiPropertyOptional({ description: 'Latitud GPS de la lectura', example: -19.033 })
  @IsOptional()
  @IsNumber({}, { message: 'La latitud debe ser numérica' })
  latitud?: number;

  @ApiPropertyOptional({ description: 'Longitud GPS de la lectura', example: -65.262 })
  @IsOptional()
  @IsNumber({}, { message: 'La longitud debe ser numérica' })
  longitud?: number;

  @ApiPropertyOptional({ description: 'URL de evidencia en caso de anomalías en el medidor', example: 'https://storage.com/anomalia_1.jpg' })
  @IsOptional()
  @IsString()
  @IsUrl({}, { message: 'La foto de evidencia debe ser una URL válida' })
  fotoEvidencia?: string;
}