# Integrations

The following integrations are managed on the Integrations page:

| Integration | Type | Config location | Notes |
|-------------|------|-----------------|-------|
| n8n | n8n | Server-side | Webhook URL + secret from env |
| PostgreSQL | postgresql | Server-side | DATABASE_URL |
| OpenAI | openai | Server-side | API key (never to frontend) |
| Anthropic | anthropic | Server-side | API key |
| Google Gemini | gemini | Server-side | API key |
| Slack | slack | Server-side | Bot token |
| Gmail | gmail | Server-side | OAuth credentials |
| Custom REST API | custom_rest | Server-side | Base URL + auth |

## Security

Integration credentials are configured and stored server-side only. The frontend never receives secrets. The `/configure` endpoint accepts configuration and persists it encrypted/hashed as appropriate. Connection tests are performed server-side.

## n8n webhook

The backend posts ticket payloads to `N8N_TICKET_WEBHOOK_URL` authenticated via the `N8N_WEBHOOK_HEADER_NAME` header using `N8N_WEBHOOK_SECRET`. n8n responds with classification data, which the backend writes back via `/api/webhooks/n8n/callback`.
