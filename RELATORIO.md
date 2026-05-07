# Relatório Final — Sistema de Barbearia

**Data de geração:** 2026-05-07  
**Versão:** 1.0.0

---

## 1. Visão Geral

Sistema completo para gestão de barbearia single-tenant, composto por:

| Componente | Tecnologia | Porta |
|---|---|---|
| **Backend API** | NestJS + TypeScript | 3000 |
| **Frontend Web** | React 18 + Vite + TailwindCSS | 5173 |
| **App Mobile** | React Native + Expo | 8081 |
| **Banco de dados** | JSON (arquivo `data/db.json`) | — |

---

## 2. Estrutura de Arquivos

```
barbershop/
├── backend/
│   ├── src/
│   │   ├── main.ts                          # Ponto de entrada, CORS, ValidationPipe
│   │   ├── app.module.ts                    # Módulo raiz
│   │   ├── database/
│   │   │   ├── database.module.ts           # Módulo global
│   │   │   └── json-database.service.ts     # CRUD em db.json
│   │   ├── auth/
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts           # POST /auth/login, /register, GET /me
│   │   │   ├── auth.service.ts              # Lógica de login/registro com bcrypt
│   │   │   ├── jwt.strategy.ts              # Validação JWT via Passport
│   │   │   ├── jwt-auth.guard.ts            # Guard de autenticação
│   │   │   ├── roles.guard.ts               # Guard de autorização por role
│   │   │   ├── roles.decorator.ts           # @Roles() decorator
│   │   │   └── dto/                         # LoginDto, RegisterDto
│   │   ├── users/
│   │   │   ├── users.module.ts
│   │   │   ├── users.controller.ts          # GET/PUT/DELETE /users
│   │   │   ├── users.service.ts
│   │   │   └── dto/update-user.dto.ts
│   │   ├── services/
│   │   │   ├── services.module.ts
│   │   │   ├── services.controller.ts       # CRUD /services
│   │   │   ├── services.service.ts
│   │   │   └── dto/
│   │   ├── appointments/
│   │   │   ├── appointments.module.ts
│   │   │   ├── appointments.controller.ts   # CRUD /appointments + slots
│   │   │   ├── appointments.service.ts
│   │   │   └── dto/
│   │   └── barbershop/
│   │       ├── barbershop.module.ts
│   │       ├── barbershop.controller.ts     # GET/PUT /barbershop + dashboard
│   │       ├── barbershop.service.ts
│   │       └── dto/
│   ├── data/
│   │   └── db.json                          # Banco de dados JSON
│   ├── package.json
│   └── tsconfig.json
│
├── frontend-web/
│   ├── src/
│   │   ├── api/axios.ts                     # Instância Axios com interceptors JWT
│   │   ├── contexts/AuthContext.tsx          # Contexto global de autenticação
│   │   ├── components/
│   │   │   ├── Layout.tsx                   # Wrapper com Sidebar
│   │   │   ├── Sidebar.tsx                  # Navegação lateral com controle de roles
│   │   │   └── StatusBadge.tsx              # Badge colorido de status
│   │   ├── pages/
│   │   │   ├── Login/                       # Tela de login
│   │   │   ├── Register/                    # Tela de cadastro
│   │   │   ├── Dashboard/                   # Cards de estatísticas do dia
│   │   │   ├── Appointments/                # Lista + modal de novo agendamento
│   │   │   ├── Services/                    # CRUD de serviços
│   │   │   ├── Users/                       # Gerenciamento de usuários (admin)
│   │   │   └── Barbershop/                  # Configurações da barbearia
│   │   └── App.tsx                          # Roteamento com proteção por role
│   ├── index.html
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── package.json
│
└── frontend-mobile/
    ├── src/
    │   ├── api/axios.ts                     # Axios com AsyncStorage (token JWT)
    │   ├── contexts/AuthContext.tsx          # Auth com AsyncStorage
    │   ├── navigation/index.tsx             # Stack + Bottom Tabs Navigator
    │   └── screens/
    │       ├── Auth/
    │       │   ├── Login.tsx                # Tela de login
    │       │   └── Register.tsx             # Tela de cadastro
    │       ├── Home/index.tsx               # Dashboard do cliente (agendamentos hoje)
    │       ├── Services/index.tsx           # Listagem de serviços com botão agendar
    │       ├── Appointments/index.tsx       # Histórico + cancelar
    │       └── BookAppointment/index.tsx    # Fluxo de 4 passos para agendar
    ├── App.tsx
    ├── app.json
    └── package.json
```

---

## 3. Banco de Dados (db.json)

### Estrutura
```json
{
  "users":        [...],
  "services":     [...],
  "appointments": [...],
  "barbershop":   {...}
}
```

### Modelo: User
| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (UUID) | Identificador único |
| `name` | string | Nome completo |
| `email` | string | E-mail único |
| `passwordHash` | string | Senha criptografada com bcrypt (salt 10) |
| `role` | `admin` \| `barber` \| `client` | Papel do usuário |
| `phone` | string | Telefone |
| `active` | boolean | Conta ativa/desativada |
| `createdAt` | ISO string | Data de criação |

### Modelo: Service
| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (UUID) | Identificador único |
| `name` | string | Nome do serviço |
| `description` | string | Descrição |
| `duration` | number | Duração em minutos |
| `price` | number | Preço em reais |
| `active` | boolean | Visível para agendamento |
| `createdAt` | ISO string | Data de criação |

### Modelo: Appointment
| Campo | Tipo | Descrição |
|---|---|---|
| `id` | string (UUID) | Identificador único |
| `clientId` | string | Referência ao usuário cliente |
| `barberId` | string | Referência ao barbeiro |
| `serviceId` | string | Referência ao serviço |
| `date` | string (YYYY-MM-DD) | Data do agendamento |
| `time` | string (HH:MM) | Horário |
| `status` | `pending` \| `confirmed` \| `cancelled` \| `completed` | Status |
| `notes` | string | Observações do cliente |
| `createdAt` | ISO string | Data de criação |

### Modelo: Barbershop
| Campo | Tipo | Descrição |
|---|---|---|
| `name` | string | Nome da barbearia |
| `address` | string | Endereço |
| `phone` | string | Telefone |
| `openTime` | string (HH:MM) | Horário de abertura |
| `closeTime` | string (HH:MM) | Horário de fechamento |
| `workDays` | number[] | Dias da semana (0=Dom, 6=Sáb) |

---

## 4. API REST — Endpoints

Base URL: `http://localhost:3000/api`

### Auth
| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/auth/register` | Público | Cadastrar novo usuário |
| POST | `/auth/login` | Público | Login, retorna JWT |
| GET | `/auth/me` | Autenticado | Perfil do usuário logado |

### Users
| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/users` | admin | Listar todos (filtro: `?role=`) |
| GET | `/users/barbers` | Autenticado | Listar barbeiros ativos |
| GET | `/users/:id` | Autenticado | Buscar por ID |
| PUT | `/users/:id` | Autenticado (próprio ou admin) | Atualizar dados |
| DELETE | `/users/:id` | admin | Remover usuário |

### Services
| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/services` | Público | Listar serviços (`?active=true`) |
| GET | `/services/:id` | Público | Buscar serviço |
| POST | `/services` | admin | Criar serviço |
| PUT | `/services/:id` | admin | Atualizar serviço |
| DELETE | `/services/:id` | admin | Remover serviço |

### Appointments
| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/appointments` | Autenticado | Listar (admin=todos, barber=seus, client=seus) |
| GET | `/appointments/available-slots` | Autenticado | Horários livres (`?date=&barberId=`) |
| GET | `/appointments/:id` | Autenticado | Buscar por ID |
| POST | `/appointments` | Autenticado | Criar agendamento |
| PUT | `/appointments/:id/status` | Autenticado | Atualizar status |
| DELETE | `/appointments/:id` | admin | Remover agendamento |

### Barbershop
| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/barbershop` | Público | Dados da barbearia |
| GET | `/barbershop/dashboard` | admin, barber | Estatísticas do dia |
| PUT | `/barbershop` | admin | Atualizar configurações |

---

## 5. Autenticação e Autorização

- **JWT** com validade de 7 dias, secret configurável via `JWT_SECRET` (env)
- **Roles:** `admin`, `barber`, `client`
- **Fluxo:** Login → recebe `token` → envia como `Authorization: Bearer <token>`
- **Proteção:** `JwtAuthGuard` + `RolesGuard` com decorator `@Roles(...)`

---

## 6. Contas Padrão (Seed)

| E-mail | Senha | Role |
|---|---|---|
| admin@barbearia.com | password | admin |
| joao@barbearia.com | password | barber |
| carlos@barbearia.com | password | barber |

> **Importante:** A senha `password` foi hasheada com bcrypt (salt 10). Troque em produção.

---

## 7. Serviços Pré-cadastrados

| Nome | Duração | Preço |
|---|---|---|
| Corte Masculino | 30min | R$ 35,00 |
| Barba | 20min | R$ 25,00 |
| Corte + Barba | 50min | R$ 55,00 |
| Sobrancelha | 15min | R$ 15,00 |
| Hidratação | 40min | R$ 45,00 |

---

## 8. Frontend Web — Funcionalidades por Role

| Página | admin | barber | client |
|---|---|---|---|
| Dashboard (estatísticas) | ✅ | ✅ | ❌ |
| Agendamentos (todos) | ✅ | ✅ (só os seus) | ✅ (só os seus) |
| Alterar status de agendamento | ✅ | ✅ | ❌ |
| Cancelar agendamento | ✅ | ✅ | ✅ (só pendentes) |
| Criar agendamento | ✅ | ✅ | ✅ |
| Serviços (visualizar) | ✅ | ✅ | ✅ |
| Serviços (criar/editar/excluir) | ✅ | ❌ | ❌ |
| Usuários (gerenciar) | ✅ | ❌ | ❌ |
| Configurações da barbearia | ✅ | ❌ | ❌ |

---

## 9. App Mobile — Fluxo do Cliente

```
Login / Cadastro
       ↓
    Home
    ├── Informações da barbearia
    ├── Agendamentos do dia
    └── Botão "Agendar Horário"
           ↓
    BookAppointment (4 passos)
    ├── 1. Escolher serviço
    ├── 2. Escolher barbeiro
    ├── 3. Escolher data e horário
    └── 4. Confirmar + observações
    
    Serviços (aba)
    └── Lista com preços + botão agendar direto
    
    Meus Agendamentos (aba)
    ├── Histórico completo
    └── Cancelar agendamentos pendentes
```

---

## 10. Como Rodar o Projeto

### Pré-requisitos
- Node.js 18+
- npm ou yarn
- Expo CLI (`npm install -g expo-cli`)

### Backend
```bash
cd barbershop/backend
npm install
npm run start:dev
# API disponível em http://localhost:3000/api
```

### Frontend Web
```bash
cd barbershop/frontend-web
npm install
npm run dev
# Disponível em http://localhost:5173
```

### App Mobile
```bash
cd barbershop/frontend-mobile
npm install
npx expo start
# Escaneie o QR code com Expo Go (Android/iOS)
# Ou pressione 'a' para Android / 'i' para iOS
```

> **Atenção para o mobile:** Edite `src/api/axios.ts` e ajuste o `BASE_URL`:
> - Emulador Android: `http://10.0.2.2:3000/api`
> - Emulador iOS / Expo Go na mesma rede: `http://<IP_DA_SUA_MAQUINA>:3000/api`
> - Expo Go no mesmo computador: `http://localhost:3000/api`

---

## 11. Variáveis de Ambiente (Backend)

| Variável | Padrão | Descrição |
|---|---|---|
| `JWT_SECRET` | `barbershop-secret-key-2024` | Chave secreta JWT |
| `PORT` | `3000` | Porta do servidor |

Crie um `.env` em `backend/` para sobrescrever:
```env
JWT_SECRET=sua-chave-secreta-muito-segura
PORT=3000
```

---

## 12. Lógica de Horários Disponíveis

O endpoint `GET /appointments/available-slots?date=&barberId=` retorna apenas horários:
1. Dentro do horário de funcionamento da barbearia (`openTime` → `closeTime`)
2. Em intervalos de **30 minutos**
3. Que **não estejam ocupados** por agendamentos ativos (status ≠ `cancelled`) do mesmo barbeiro na mesma data
4. Em dias incluídos em `workDays` da barbearia

---

## 13. Próximos Passos Sugeridos

| Feature | Prioridade | Descrição |
|---|---|---|
| Banco de dados real | Alta | Migrar JSON → PostgreSQL/SQLite com TypeORM |
| Notificações | Alta | E-mail/SMS de confirmação para cliente |
| Pagamento | Média | Integrar Stripe ou Mercado Pago |
| Push notifications | Média | Lembretes de agendamento no mobile |
| Upload de avatar | Baixa | Foto do barbeiro |
| Relatório financeiro | Média | Receita por período, por serviço |
| Agendamento recorrente | Baixa | Agendar toda semana |
| Multi-barbeiro no slot | Baixa | Dois barbeiros no mesmo horário |

---

## 14. Resumo Técnico

| Aspecto | Detalhe |
|---|---|
| Total de arquivos criados | ~45 arquivos |
| Endpoints da API | 20 endpoints |
| Módulos NestJS | 6 (database, auth, users, services, appointments, barbershop) |
| Páginas Web | 7 (login, register, dashboard, appointments, services, users, barbershop) |
| Telas Mobile | 7 (login, register, home, services, appointments, book appointment) |
| Roles de acesso | 3 (admin, barber, client) |
| Validação | class-validator (backend) + HTML5 (web) + Alert (mobile) |
| Autenticação | JWT HS256 (7 dias) + bcrypt (salt 10) |
