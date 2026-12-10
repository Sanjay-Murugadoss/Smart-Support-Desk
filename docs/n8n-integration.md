# n8n Integration

## Workflow

Import `n8n/workflow-ticket-classification.json` into n8n.

The workflow:
1. Receives ticket payload via webhook (`/webhook/ticket`)
2. Switches on `category` (billing / technical / account / general)
3. Sets `assignedTeam`, `priority`, `status` per category
4. POSTs classification result to backend callback `/api/webhooks/n8n/callback`

## Environment

Set these on the backend (server-side only):

- `N8N_BASE_URL=http://localhost:5678`
- `N8N_TICKET_WEBHOOK_URL=http://localhost:5678/webhook/ticket`
- `N8N_WEBHOOK_SECRET=change-this-n8n-hmac-secret`
- `N8N_WEBHOOK_HEADER_NAME=X-N8N-Webhook-Secret`

## Payload sent to n8n

```json
{
  "requestId": "req_abc123",
  "customerName": "John",
  "email": "john@example.com",
  "subject": "Payment failed",
  "message": "My payment failed twice",
  "category": "billing"
}
```

## Response expected from n8n

```json
{
  "ticketNumber": "TK-...",
  "category": "billing",
  "priority": "high",
  "assignedTeam": "Billing Team",
  "status": "open"
}
```

The backend does not call n8n from the browser; all communication is server-side via Axios.
