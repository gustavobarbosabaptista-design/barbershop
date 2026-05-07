import { IsString, IsOptional, IsArray, IsNumber } from 'class-validator';

export class UpdateBarbershopDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  openTime?: string;

  @IsOptional()
  @IsString()
  closeTime?: string;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  workDays?: number[];
}
