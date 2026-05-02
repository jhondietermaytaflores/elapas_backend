import { IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GenerarPagoDto {
  @ApiProperty({ description: 'ID de la factura que el ciudadano desea pagar', example: 789 })
  @IsInt()
  @Min(1)
  facturaId!: number;
}