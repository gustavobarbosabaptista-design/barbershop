import { Injectable } from '@nestjs/common';
import { JsonDatabaseService } from '../database/json-database.service';
import { UpdateBarbershopDto } from './dto/update-barbershop.dto';

@Injectable()
export class BarbershopService {
  constructor(private db: JsonDatabaseService) {}

  findOne() {
    return this.db.getBarbershop();
  }

  update(dto: UpdateBarbershopDto) {
    return this.db.updateBarbershop(dto as any);
  }

  getDashboard() {
    const today = new Date().toISOString().split('T')[0];
    const allAppointments = this.db.getAppointments();
    const todayAppointments = allAppointments.filter(a => a.date === today);

    const stats = {
      total: allAppointments.length,
      today: todayAppointments.length,
      pending: todayAppointments.filter(a => a.status === 'pending').length,
      confirmed: todayAppointments.filter(a => a.status === 'confirmed').length,
      completed: todayAppointments.filter(a => a.status === 'completed').length,
      cancelled: todayAppointments.filter(a => a.status === 'cancelled').length,
    };

    const services = this.db.getServices();
    const users = this.db.getUsers();

    return {
      date: today,
      stats,
      totalClients: users.filter(u => u.role === 'client').length,
      totalBarbers: users.filter(u => u.role === 'barber').length,
      totalServices: services.filter(s => s.active).length,
    };
  }
}
