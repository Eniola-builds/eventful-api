# Eventful API 
 
TypeScript + Express backend for events, Zod validation, ticket purchases, Paystack webhook verification, and QR scanning. 
 
## Setup 
npm install 
npx tsc --noEmit 
npm run dev 
 
## Env Vars 
PORT=4000 
PAYSTACK_SECRET_KEY=your_paystack_secret_key 
 
## Endpoints 
- POST /api/events (title, description, venue, startsAt, priceNaira, capacity, creatorReminders?) 
- GET /api/events/:eventId 
- GET /api/events/mine 
- POST /api/tickets/:eventId/buy 
- GET /api/tickets/mine 
- POST /api/tickets/webhook/paystack 
- POST /api/tickets/scan
