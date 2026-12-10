# API Documentation

Base URL: `http://localhost:4000/api`

## Authentication

Endpoints under `/api/tickets` (mutation), `/api/dashboard`, `/api/automations`, `/api/integrations` require a JWT Bearer token.

Obtain a token via `POST /api/auth/login`.

```
Authorization: Bearer <token>
```

## Endpoints

### Health

**GET /api/health**

Returns service status, database connectivity, and n8n configuration status.

### Auth

**POST /api/auth/register**
Body: `{ email, password, name?, role? }`

**POST /api/auth/login**
Body: `{ email, password }`
Response: `{ token, user }`

**GET /api/auth/me**
Returns the authenticated user.

### Tickets

**POST /api/tickets**
Body: `{ customerName, email, subject, message, category }`
Creates a ticket, forwards to n8n for classification, returns confirmation.
Rate-limited (10 per 15 min). Idempotent via `Idempotency-Key` header.

**GET /api/tickets**
Query: `page, limit, search, category, priority, status, sort, order`
Paginated list with filtering and search.

**GET /api/tickets/:id**
Single ticket detail.

**PATCH /api/tickets/:id**
Body: `{ status?, priority?, assignedTeam?, assignedToId?, subject?, message?, category? }`

### Dashboard

**GET /api/dashboard/stats**
Real-time aggregated statistics.

### Automations

**GET /api/automations/health**
n8n and webhook connectivity status.

**POST /api/automations/test**
Test n8n connection.

**POST /api/automations/test-workflow**
Trigger a test workflow execution.

**GET /api/automations/executions**
Paginated execution history.

**GET /api/automations/executions/:id**
Execution detail with error information.

### Webhooks

**POST /api/webhooks/n8n/callback**
n8n posts classification results here. Updates the ticket and records an execution.

### Integrations

**GET /api/integrations**
List all integrations with connection state.

**POST /api/integrations/:id/test**
Test connection to an integration.

**POST /api/integrations/:id/configure**
Configure an integration (server-side credentials only).

## Error Format

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [...]
  }
}
```

## Rate Limits

- Global: 100 requests per 15 minutes per IP.
- Ticket submit: 10 requests per 15 minutes per IP.
