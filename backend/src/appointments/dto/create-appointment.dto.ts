import { IsString, IsOptional, Matches } from 'class-validator';

export class CreateAppointmentDto {
  @IsString()
  barberId: string;

  @IsString()
  serviceId: string;

  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Data deve ser no formato YYYY-MM-DD' })
  date: string;

  @IsString()
  @Matches(/^\d{2}:\d{2}$/, { message: 'Horário deve ser no formato HH:MM' })
  time: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  clientId?: string;
}
