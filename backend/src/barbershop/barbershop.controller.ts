import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { BarbershopService } from './barbershop.service';
import { UpdateBarbershopDto } from './dto/update-barbershop.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('barbershop')
export class BarbershopController {
  constructor(private barbershopService: BarbershopService) {}

  @Get()
  findOne() {
    return this.barbershopService.findOne();
  }

  @Get('dashboard')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'barber')
  getDashboard() {
    return this.barbershopService.getDashboard();
  }

  @Put()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  update(@Body() dto: UpdateBarbershopDto) {
    return this.barbershopService.update(dto);
  }
}
