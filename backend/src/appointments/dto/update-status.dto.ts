import { IsIn } from 'class-validator';

export class UpdateStatusDto {
  @IsIn(['pending', 'confirmed', 'cancelled', 'completed'])
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
}
