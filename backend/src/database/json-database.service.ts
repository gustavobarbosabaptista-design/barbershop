import { Injectable, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'barber' | 'client';
  phone: string;
  active: boolean;
  createdAt: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  active: boolean;
  createdAt: string;
}

export interface Appointment {
  id: string;
  clientId: string;
  barberId: string;
  serviceId: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  notes: string;
  createdAt: string;
}

export interface Barbershop {
  name: string;
  address: string;
  phone: string;
  openTime: string;
  closeTime: string;
  workDays: number[];
}

export interface Database {
  users: User[];
  services: Service[];
  appointments: Appointment[];
  barbershop: Barbershop;
}

@Injectable()
export class JsonDatabaseService implements OnModuleInit {
  private readonly dbPath = path.join(process.cwd(), 'data', 'db.json');
  private data: Database;

  onModuleInit() {
    this.load();
  }

  private load() {
    const raw = fs.readFileSync(this.dbPath, 'utf-8');
    this.data = JSON.parse(raw);
  }

  private save() {
    fs.writeFileSync(this.dbPath, JSON.stringify(this.data, null, 2), 'utf-8');
  }

  getUsers(): User[] {
    return this.data.users;
  }

  getUserById(id: string): User | undefined {
    return this.data.users.find(u => u.id === id);
  }

  getUserByEmail(email: string): User | undefined {
    return this.data.users.find(u => u.email === email);
  }

  createUser(user: User): User {
    this.data.users.push(user);
    this.save();
    return user;
  }

  updateUser(id: string, updates: Partial<User>): User | undefined {
    const idx = this.data.users.findIndex(u => u.id === id);
    if (idx === -1) return undefined;
    this.data.users[idx] = { ...this.data.users[idx], ...updates };
    this.save();
    return this.data.users[idx];
  }

  deleteUser(id: string): boolean {
    const idx = this.data.users.findIndex(u => u.id === id);
    if (idx === -1) return false;
    this.data.users.splice(idx, 1);
    this.save();
    return true;
  }

  getServices(): Service[] {
    return this.data.services;
  }

  getServiceById(id: string): Service | undefined {
    return this.data.services.find(s => s.id === id);
  }

  createService(service: Service): Service {
    this.data.services.push(service);
    this.save();
    return service;
  }

  updateService(id: string, updates: Partial<Service>): Service | undefined {
    const idx = this.data.services.findIndex(s => s.id === id);
    if (idx === -1) return undefined;
    this.data.services[idx] = { ...this.data.services[idx], ...updates };
    this.save();
    return this.data.services[idx];
  }

  deleteService(id: string): boolean {
    const idx = this.data.services.findIndex(s => s.id === id);
    if (idx === -1) return false;
    this.data.services.splice(idx, 1);
    this.save();
    return true;
  }

  getAppointments(): Appointment[] {
    return this.data.appointments;
  }

  getAppointmentById(id: string): Appointment | undefined {
    return this.data.appointments.find(a => a.id === id);
  }

  getAppointmentsByClient(clientId: string): Appointment[] {
    return this.data.appointments.filter(a => a.clientId === clientId);
  }

  getAppointmentsByBarber(barberId: string): Appointment[] {
    return this.data.appointments.filter(a => a.barberId === barberId);
  }

  getAppointmentsByDate(date: string): Appointment[] {
    return this.data.appointments.filter(a => a.date === date);
  }

  createAppointment(appointment: Appointment): Appointment {
    this.data.appointments.push(appointment);
    this.save();
    return appointment;
  }

  updateAppointment(id: string, updates: Partial<Appointment>): Appointment | undefined {
    const idx = this.data.appointments.findIndex(a => a.id === id);
    if (idx === -1) return undefined;
    this.data.appointments[idx] = { ...this.data.appointments[idx], ...updates };
    this.save();
    return this.data.appointments[idx];
  }

  deleteAppointment(id: string): boolean {
    const idx = this.data.appointments.findIndex(a => a.id === id);
    if (idx === -1) return false;
    this.data.appointments.splice(idx, 1);
    this.save();
    return true;
  }

  getBarbershop(): Barbershop {
    return this.data.barbershop;
  }

  updateBarbershop(updates: Partial<Barbershop>): Barbershop {
    this.data.barbershop = { ...this.data.barbershop, ...updates };
    this.save();
    return this.data.barbershop;
  }
}
