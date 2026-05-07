import { Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { JsonDatabaseService } from '../database/json-database.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@Injectable()
export class ServicesService {
  constructor(private db: JsonDatabaseService) {}

  findAll(activeOnly = false) {
    const services = this.db.getServices();
    return activeOnly ? services.filter(s => s.active) : services;
  }

  findOne(id: string) {
    const service = this.db.getServiceById(id);
    if (!service) throw new NotFoundException('Serviço não encontrado');
    return service;
  }

  create(dto: CreateServiceDto) {
    return this.db.createService({
      id: uuidv4(),
      name: dto.name,
      description: dto.description || '',
      duration: dto.duration,
      price: dto.price,
      active: true,
      createdAt: new Date().toISOString(),
    });
  }

  update(id: string, dto: UpdateServiceDto) {
    this.findOne(id);
    const updated = this.db.updateService(id, dto as any);
    return updated;
  }

  remove(id: string) {
    this.findOne(id);
    this.db.deleteService(id);
    return { message: 'Serviço removido com sucesso' };
  }
}
