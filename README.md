# WAYLO | Travel discovery & AI assistant

A responsive travel-discovery web application that demonstrates how travellers could explore destinations, discover local guides and plan personalised experiences. The project combines a React front end with a server-side Gemini integration.

**[Live demo — original deployment](https://waylo-azure.vercel.app/)**

> Portfolio prototype. Destinations, guide profiles and experience ideas are demonstration content; they are not verified offers, prices or bookings. The linked demo may run an earlier version of this code.

## Features

- Responsive, editorial-style landing page with an animated hero and mobile navigation.
- Destination catalogue with individual pages for Morocco (Marrakech), Japan (Kyoto) and Patagonia (Argentina and Chile).
- Demonstration guide catalogue with filters for country, city, language and speciality, plus individual guide profiles.
- Experience and accommodation inspiration pages.
- Travel-planning and contact forms with browser validation and explicit feedback that requests are not sent.
- WAYLO AI: a conversational travel assistant with a server-side Google Gemini integration, suggested questions and a resettable conversation.
- Client-side navigation using React Router.

## Technology stack

| Area | Technologies |
| --- | --- |
| Front end | React 19, JavaScript (JSX), React Router |
| Styling and animation | Tailwind CSS 4, custom CSS, Motion, Lucide icons |
| Build tool | Vite 8 |
| AI integration | Google Gemini API, `@google/generative-ai` |
| Server | Node.js Vercel Function |
| Deployment | Vercel |
| Testing | Node.js built-in test runner |

## Architecture

```text
Browser (React + React Router)
    ├── Destination and guide catalogue (demo data)
    ├── Travel request forms (client-side validation only)
    └── WAYLO AI chat
          │ POST /api/chat
          ▼
      Vercel Function (Node.js)
          ├── Request validation and basic per-instance rate limiter
          └── Google Gemini API (server-side credentials)
```

```text
api/chat.js                Serverless chat endpoint
server/chat-validation.js  Request validation and message transformation
src/main.jsx               React views, routes and components
src/style.css              Responsive styling and animations
src/data/models.js         Proposed models for future persistence
tests/                     Unit tests for chat validation
vercel.json                Vercel API and SPA routing
```

## Getting started

Requirements: Node.js 20.19+ or 22.12+ (a supported LTS release is recommended) and npm.

```bash
npm ci
npm run dev
```

Open the URL printed by Vite. All catalogue routes and demonstration forms can be explored without an API key. The Vite development server does not run the Vercel Function. To test the AI endpoint locally, use the Vercel CLI with `vercel dev` and configure the server environment as described below.

### AI configuration

Create a local `.env.local` file from `.env.example` if testing the Vercel Function locally. In PowerShell:

```powershell
Copy-Item .env.example .env.local
```

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Server-only API credential from Google AI Studio. Required for live AI responses. |
| `GEMINI_MODEL` | Optional model identifier. The implementation defaults to `gemini-2.5-flash-lite`. Choose an available model for your project. |

Never commit `.env.local` or place the key in browser code or a `VITE_` variable. The client sends its chat requests to `/api/chat`, and the server calls Gemini. Without configuration, a live endpoint returns a clear unavailable response. Check [Google's model documentation](https://ai.google.dev/gemini-api/docs/models) and [pricing](https://ai.google.dev/gemini-api/docs/pricing) before enabling the integration.

## Quality checks

```bash
npm test
npm run build
npm audit
```

The included unit tests exercise valid message conversion, malformed JSON, invalid or missing messages, role validation, message and history limits, and oversized UTF-8 payloads. The tests do not contact Google, consume API quota or require real credentials.

The production build is written to `dist/`; `npm run preview` serves the built front end locally. Test the live serverless integration separately with a dedicated development key and project.

## Security and privacy considerations

- The API key is read from the server environment and is excluded from the client bundle.
- The endpoint accepts POST only and validates the serialized request size (12,000 bytes), message count (12), role, content and individual message length (2,000 characters). The size check occurs after the hosting platform has parsed or received the body; it is not a streaming ingress limit.
- A basic in-memory rate limiter exists (12 requests per minute per key per instance). For a real public service, use a trusted shared rate limiter or gateway, quotas, usage alerts and verified client identity; the function's local counter is not a global abuse-control mechanism.
- The UI displays an explicit warning that chat messages are sent to Gemini; visitors should not submit sensitive or personal information. No chat database is implemented by this application. Hosting and AI providers may process requests under their own terms.
- The AI's system instruction limits suggestions to catalogue destinations and reminds visitors that availability, offers and bookings require human confirmation. AI output is not guaranteed accurate.
- For a production launch, review the data handling, provider terms, legal notices, rate limits, output budgets, monitoring and migration to a currently supported Gemini SDK. The portfolio is not a production security certification.

## Deployment

Import the repository into Vercel as a Vite project. Set the build command to `npm run build` and the output directory to `dist`. Configure `GEMINI_API_KEY` and, if desired, `GEMINI_MODEL` as server environment variables for the appropriate environment. The `vercel.json` rules preserve API routes and client-side routing. Keep development and production credentials separate.

## Current limitations and roadmap

This version does **not** implement Supabase, persistent user accounts, actual guide assignments, email delivery, hotel inventory, reservations or payments. `src/data/models.js` outlines proposed models (Country, City, Guide, Experience, GuideRequest and GuideAssignment); it is not a database schema backed by a running service.

Possible next steps include a persistent request database, a secure administrative assignment workflow, verified guide listings, email notifications, stronger abuse controls and a reviewed privacy policy. Do not enable actual customer data collection until these protections and operational requirements are in place.

## Assets

The project uses externally hosted demonstration photos (Unsplash), hero video (Pexels) and fonts (Google Fonts). Confirm the applicable usage terms, attribution and rights before commercial reuse or redistributing those assets.
