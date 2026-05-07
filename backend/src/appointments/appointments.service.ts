import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { JsonDatabaseService } from '../database/json-database.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@Injectable()
export class AppointmentsService {
  constructor(private db: JsonDatabaseService) {}

  findAll(user: any, date?: string, barberId?: string) {
    let appointments = this.db.getAppointments();

    if (user.role === 'client') {
      appointments = appointments.filter(a => a.clientId === user.id);
    } else if (user.role === 'barber') {
      appointments = appointments.filter(a => a.barberId === user.id);
    }

    if (date) appointments = appointments.filter(a => a.date === date);
    if (barberId && user.role !== 'barber') appointments = appointments.filter(a => a.barberId === barberId);

    return appointments.map(a => this.enrichAppointment(a));
  }

  findOne(id: string, user: any) {
    const appointment = this.db.getAppointmentById(id);
    if (!appointment) throw new NotFoundException('Agendamento não encontrado');

    if (user.role === 'client' && appointment.clientId !== user.id) {
      throw new ForbiddenException('Sem permissão');
    }
    if (user.role === 'barber' && appointment.barberId !== user.id) {
      throw new ForbiddenException('Sem permissão');
    }

    return this.enrichAppointment(appointment);
  }

  getAvailableSlots(date: string, barberId: string) {
    const barbershop = this.db.getBarbershop();
    const barber = this.db.getUserById(barberId);
    if (!barber || barber.role !== 'barber') {
      throw new NotFoundException('Barbeiro não encontrado');
    }

    const dayOfWeek = new Date(date + 'T12:00:00').getDay();
    if (!barbershop.workDays.includes(dayOfWeek)) {
      return { date, barberId, slots: [], message: 'Barbearia fechada neste dia' };
    }

    const slots = this.generateTimeSlots(barbershop.openTime, barbershop.closeTime, 30);
    const bookedAppointments = this.db
      .getAppointmentsByDate(date)
      .filter(a => a.barberId === barberId && a.status !== 'cancelled');

    const bookedTimes = bookedAppointments.map(a => a.time);
    const availableSlots = slots.filter(slot => !bookedTimes.includes(slot));

    return { date, barberId, slots: availableSlots };
  }

  private generateTimeSlots(open: string, close: string, interval: number): string[] {
    const slots: string[] = [];
    const [openH, openM] = open.split(':').map(Number);
    const [closeH, closeM] = close.split(':').map(Number);

    let current = openH * 60 + openM;
    const end = closeH * 60 + closeM;

    while (current < end) {
      const h = Math.floor(current / 60).toString().padStart(2, '0');
      const m = (current % 60).toString().padStart(2, '0');
      slots.push(`${h}:${m}`);
      current += interval;
    }
    return slots;
  }

  async create(dto: CreateAppointmentDto, user: any) {
    const barber = this.db.getUserById(dto.barberId);
    if (!barber || barber.role !== 'barber') {
      throw new BadRequestException('Barbeiro inválido');
    }

    const service = this.db.getServiceById(dto.serviceId);
    if (!service || !service.active) {
      throw new BadRequestException('Serviço inválido ou inativo');
    }

    const clientId = user.role === 'client' ? user.id : (dto.clientId || user.id);

    const conflict = this.db.getAppointments().find(
      a => a.barberId === dto.barberId &&
           a.date === dto.date &&
           a.time === dto.time &&
           a.status !== 'cancelled',
    );
    if (conflict) throw new BadRequestException('Horário já ocupado');

    const appointment = this.db.createAppointment({
      id: uuidv4(),
      clientId,
      barberId: dto.barberId,
      serviceId: dto.serviceId,
      date: dto.date,
      time: dto.time,
      status: 'pending',
      notes: dto.notes || '',
      createdAt: new Date().toISOString(),
    });

    return this.enrichAppointment(appointment);
  }

  updateStatus(id: string, dto: UpdateStatusDto, user: any) {
    const appointment = this.db.getAppointmentById(id);
    if (!appointment) throw new NotFoundException('Agendamento não encontrado');

    if (user.role === 'client') {
      if (appointment.clientId !== user.id) throw new ForbiddenException('Sem permissão');
      if (dto.status !== 'cancelled') throw new ForbiddenException('Cliente só pode cancelar');
    }

    if (user.role === 'barber' && appointment.barberId !== user.id) {
      throw new ForbiddenException('Sem permissão');
    }

    const updated = this.db.updateAppointment(id, { status: dto.status });
    return this.enrichAppointment(updated);
  }

  remove(id: string, user: any) {
    const appointment = this.db.getAppointmentById(id);
    if (!appointment) throw new NotFoundException('Agendamento não encontrado');

    if (user.role !== 'admin') throw new ForbiddenException('Apenas admin pode excluir');

    this.db.deleteAppointment(id);
    return { message: 'Agendamento removido com sucesso' };
  }

  private enrichAppointment(appointment: any) {
    const client = this.db.getUserById(appointment.clientId);
    const barber = this.db.getUserById(appointment.barberId);
    const service = this.db.getServiceById(appointment.serviceId);

    return {
      ...appointment,
      client: client ? { id: client.id, name: client.name, phone: client.phone, email: client.email } : null,
      barber: barber ? { id: barber.id, name: barber.name } : null,
      service: service ? { id: service.id, name: service.name, duration: service.duration, price: service.price } : null,
    };
  }
}
