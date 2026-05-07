import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { JsonDatabaseService } from '../database/json-database.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private db: JsonDatabaseService) {}

  findAll(role?: string) {
    const users = this.db.getUsers();
    const filtered = role ? users.filter(u => u.role === role) : users;
    return filtered.map(({ passwordHash, ...u }) => u);
  }

  findOne(id: string) {
    const user = this.db.getUserById(id);
    if (!user) throw new NotFoundException('Usuário não encontrado');
    const { passwordHash, ...safe } = user;
    return safe;
  }

  findBarbers() {
    return this.findAll('barber');
  }

  update(id: string, dto: UpdateUserDto, requestingUser: any) {
    if (requestingUser.role !== 'admin' && requestingUser.id !== id) {
      throw new ForbiddenException('Sem permissão');
    }
    if (requestingUser.role !== 'admin' && dto.role) {
      throw new ForbiddenException('Apenas admin pode alterar role');
    }

    const updated = this.db.updateUser(id, dto as any);
    if (!updated) throw new NotFoundException('Usuário não encontrado');
    const { passwordHash, ...safe } = updated;
    return safe;
  }

  remove(id: string) {
    const deleted = this.db.deleteUser(id);
    if (!deleted) throw new NotFoundException('Usuário não encontrado');
    return { message: 'Usuário removido com sucesso' };
  }
}
