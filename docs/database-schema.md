# Database Schema

The application uses Prisma ORM with PostgreSQL. Models:

- **User** — platform users (ADMIN, AGENT, VIEWER roles)
- **Ticket** — support tickets with ticketNumber, requestId, category, priority, status, assignedTeam
- **AutomationExecution** — n8n workflow execution records
- **Integration** — third-party integration connection state
- **AuditLog** — immutable audit trail of mutations

### Ticket fields

`id`, `ticketNumber` (unique), `requestId` (unique), `customerName`, `email`, `subject`, `message`, `category`, `priority`, `status`, `assignedTeam`, `assignedToId`, `n8nExecutionId`, `createdAt`, `updatedAt`

### Indexes & constraints

- `ticketNumber` unique
- `requestId` unique
- Indexes on `category`, `priority`, `status`, `email`, `createdAt`, `assignedToId`

n8n keeps its own internal database tables separate from application tables.

### Migrations

```bash
cd backend
npx prisma migrate dev --name init
npx prisma generate
npx prisma migrate deploy
```
