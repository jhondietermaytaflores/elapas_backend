import { IsInt, IsNumber, IsString, IsUrl, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCorteDto {
  @ApiProperty({ description: 'ID interno del usuario al que se le realiza el corte', example: 123 })
  @IsInt()
  @Min(1)
  usuarioId!: number;

  @ApiProperty({ description: 'URL de la fotografía tomada por el técnico como evidencia del corte', example: 'https://storage.com/corte_123.jpg' })
  @IsString()
  @IsUrl({}, { message: 'Debe proporcionar la URL de la fotografía de evidencia' })
  fotoEvidencia!: string;

  @ApiProperty({ description: 'Latitud GPS donde se ejecutó el corte', example: -19.033 })
  @IsNumber()
  latitud!: number;

  @ApiProperty({ description: 'Longitud GPS donde se ejecutó el corte', example: -65.262 })
  @IsNumber()
  longitud!: number;
}