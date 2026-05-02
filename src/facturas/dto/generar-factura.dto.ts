import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GenerarFacturaDto {
  @ApiProperty({ description: 'ID interno del usuario para generar la factura', example: 456 })
  @IsInt()
  @Min(1)
  usuarioId!: number;

  @ApiProperty({ description: 'Período de facturación en formato YYYY-MM', example: '2026-04' })
  @IsString()
  @IsNotEmpty()
  periodo!: string;
}