import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ServicesModule } from './services/services.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { BarbershopModule } from './barbershop/barbershop.module';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    UsersModule,
    ServicesModule,
    AppointmentsModule,
    BarbershopModule,
  ],
})
export class AppModule {}
