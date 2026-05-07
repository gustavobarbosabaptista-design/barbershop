import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { JsonDatabaseService } from '../database/json-database.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private db: JsonDatabaseService,
    private jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = this.db.getUserByEmail(dto.email);
    if (!user) throw new UnauthorizedException('Credenciais inválidas');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Credenciais inválidas');

    if (!user.active) throw new UnauthorizedException('Conta desativada');

    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = this.jwtService.sign(payload);

    const { passwordHash, ...safeUser } = user;
    return { token, user: safeUser };
  }

  async register(dto: RegisterDto) {
    const existing = this.db.getUserByEmail(dto.email);
    if (existing) throw new ConflictException('E-mail já cadastrado');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.db.createUser({
      id: uuidv4(),
      name: dto.name,
      email: dto.email,
      passwordHash,
      role: (dto.role as any) || 'client',
      phone: dto.phone || '',
      active: true,
      createdAt: new Date().toISOString(),
    });

    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = this.jwtService.sign(payload);

    const { passwordHash: _, ...safeUser } = user;
    return { token, user: safeUser };
  }

  getProfile(userId: string) {
    const user = this.db.getUserById(userId);
    if (!user) throw new UnauthorizedException();
    const { passwordHash, ...safeUser } = user;
    return safeUser;
  }
}
