# EXCUSIOUS (Intelligent Excuse Generator)

A demo-ready Next.js application for generating short, reusable "excuse" messages. 

The project demonstrates a full-stack flow including user auth, generation (AI placeholders), template management, scheduling, in-app notifications, and Twilio SMS/voice delivery. It's intentionally demo-first and contains safe default behaviors (many external actions are demo-only until you configure credentials).

# vercel link: https://excusious.vercel.app/

Table of contents
- Project summary
- Quick start
- Environment variables
- Project layout (important files)
- Key features & behaviors
- API endpoints overview
- Background workers, scheduling & storage
- Tests & build
- Deployment notes
- Security & privacy considerations
- Troubleshooting
- Next steps and suggestions

## Project summary

- Stack: Next.js (Pages router, TypeScript), Tailwind CSS, Framer Motion, Supabase (Auth, Postgres, Storage), Twilio (optional), and small Node worker scripts.
- Purpose: demo an AI-assisted excuse generator with templates, saved history, feedback, scheduling, and optional SMS/call dispatch.
- Safety: Most external actions default to in-app/demo flows. Twilio and AI integrations require configuration.

## Quick start (development)

1. Install dependencies

```bash
npm install
```

2. Copy and edit environment variables

```bash
cp .env.example .env.local
# edit .env.local with your keys
```

3. Run the dev server

```bash
npm run dev
# open http://localhost:3000
```

4. Build and run production locally

```bash
npm run build
npm run start
```

5. Run background worker locally (scheduling/cleanup)

```bash
npm run worker:local
# or run the compiled worker after build
npm run worker:run
```

## Environment variables

Populate `.env.local` (use `.env.example` as a guide). Key variables used in the project:

- NEXT_PUBLIC_SUPABASE_URL - Supabase client URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY - Public Supabase anon key (client)
- SUPABASE_SERVICE_ROLE_KEY - Server-side service role key (keep secret)
- SUPABASE_DB_URL - Supabase client URL
- GEMINI_API_KEY= GEMINI api key
- HF_API_KEY= HF api key
- ADMIN_UIDS= id from which you can approve the schedules and generated proofs
- CLEANUP_DAYS= your choice number
- NEXT_PUBLIC_APP_NAME="EXCUSIOUS"
- RANKING_USE_AI=1
- LOCATIONIQ_KEY= api key
- TWILIO_ACCOUNT_SID - (optional) Twilio SID
- TWILIO_AUTH_TOKEN - (optional) Twilio auth token
- TWILIO_FROM_SMS - Twilio number used for SMS (E.164)
- TWILIO_FROM_VOICE - Twilio number used for voice calls (defaults to TWILIO_FROM_SMS)
- TWILIO_WHITELIST - (optional) comma-separated list of destination numbers (E.164). NOTE: this codebase allows all destinations by default if not set.
- TWILIO_VOICE_NAME - (optional) voice selection for TTS calls
- PUBLIC_BASE_URL - (optional) your external URL for Twilio webhooks (e.g., ngrok tunnel)
- LOCATIONIQ_KEY - (optional) static map provider key for map fallbacks

Any provider-specific AI keys (Gemini/HuggingFace/etc.) should also be added to `.env.local` where integration code expects them.

## Project layout (important files)

- `pages/_app.tsx` - App wrapper, kiddish per-route backgrounds, Google Translate hidden initializer, and auth session listener.
- `styles/globals.css` - Tailwind + project styles, selected-state styling (`.ie-selected`) and feedback `.ie-feedback-*` rules.
- `lib/supabase.server.ts` - Server-side Supabase client configured with service role key.
- `lib/auth.ts` - `getUserFromReq` helper: validates token with Supabase and falls back to local JWT decode if Supabase is unreachable.
- `lib/twilio.server.ts` - Twilio wrapper: `sendSms` and `placeCall` and whitelist logic.
- `components/ComposeForm.tsx` - Main compose UI (scenario/tone selection, template gallery, generate/save actions, TTS).
- `components/TemplateGallery.tsx` - Template picker (curated + DB-backed), radio select, and "Generate Template" action.
- `components/ScenarioSelector.tsx` and `components/ToneSelector.tsx` - selection controls with visible active styles.
- `pages/compose.tsx` - Compose page using `ComposeForm`.
- `pages/history.tsx` - Saved excuses, favorites, feedback; feedback vote highlights are persisted to localStorage.
- `pages/emergency.tsx` - Demo vs real Twilio flows (toggle), demo creates in-app notifications; real mode uses Twilio endpoints when configured.
- `pages/api/*` - backend API endpoints (generate, templates, feedback, history, twilio, scheduling).
- `worker/` - background worker scripts (scheduling, cleanup).

## Key features & behaviors

- Compose flow
	- Scenario and Tone selectors remain visually highlighted while the user selects them; after generating an excuse the selection may clear, per workflow.
	- Template Gallery modal supports selecting a single template and a "Generate Template" action that generates an excuse and inserts it into that template only.
	- Generated text is editable and can be saved to the DB and converted to TTS.

- Templates
	- Use `[Excuse]` in the template content to signal where the generated excuse should be inserted. If absent, the excuse is appended as a paragraph.

- Feedback & History
	- Thumbs up/down send feedback to `/api/feedback`. Visual highlight persists in `localStorage` (key: `ie-voted-feedback`) and is restored on page load.
	- Favorites toggle saves via `/api/toggle-favorite`.

- Scheduling & workers
	- `/api/schedule-task` normalizes datetime to ISO/UTC and saves tasks. A background worker executes scheduled tasks and triggers notifications or Twilio sends.

- Twilio & emergency
	- Demo mode (default) creates in-app notifications only; enabling the `real` toggle on the Emergency page will use Twilio APIs if credentials are provided.
	- By default (in this repo state), if `TWILIO_WHITELIST` is empty, all destination numbers are allowed. If you want to restrict sends explicitly, set `TWILIO_WHITELIST`.

- Auth & Supabase
	- Uses Supabase for authentication and storage; server-side uses service role key for privileged operations.
	- `lib/auth.ts` provides defensive behavior to minimize API failures when Supabase auth endpoint is temporarily unreachable.

- Internationalization
	- `next-i18next` is used for supported locales. For unsupported languages, a client-side Google Translate widget can be enabled and its selection persisted using the `googtrans` cookie and `ie-google-translate-lang` localStorage entry.

## API endpoints (summary)

- `/api/generate-excuse` (POST) — generate excuse text from scenario/tone/context.
- `/api/generate-templates` (POST) — generate templates from scenario/tone.
- `/api/generate-tts` (POST) — generate TTS audio and return a URL.
- `/api/save-excuse` (POST) — persist excuse to DB.
- `/api/history` (GET) — list user saved excuses.
- `/api/feedback` (POST) — save feedback for an excuse.
- `/api/schedule-task` (POST) — create a scheduled task; `scheduled_for` is normalized server-side.
- `/api/my-scheduled` (GET) — returns user scheduled tasks with joined `excuses(title)` where available.
- `/api/twilio/sms` (POST) — send SMS via Twilio (server checks whitelist).
- `/api/twilio/call` (POST) — place a call via Twilio.

Admin / internal endpoints:
- `/api/admin/review-proofs` — admin endpoint used for proof review.

## Background workers & scheduling

- `worker/dailyWorker.ts` and `worker/autoScheduler.ts` process scheduled tasks and cleanup proofs. Run locally with `npm run worker:local`.

## Tests & build

- Run unit tests
	```bash
	npm test
	```

- Build & type-check
	```bash
	npm run build
	```

## Deployment notes

- Use Vercel or any Node host. Ensure secrets are set in the host environment.
- Keep `SUPABASE_SERVICE_ROLE_KEY` secret; never commit it.
- If you enable Twilio voice calls in production, set `PUBLIC_BASE_URL` to a valid HTTPS URL reachable by Twilio.

## Security & privacy considerations

- Never commit sensitive keys.
- The repo defaults to demo flows for safety. If you enable Twilio and AI services, add usage safeguards (rate limits, quotas).

## Troubleshooting

- Styles not reflecting: restart dev server and hard reload browser — Tailwind/CSS updates may be cached.
- Twilio errors: check Twilio credentials and `PUBLIC_BASE_URL` for webhooks; use ngrok during development.
- Supabase auth errors: ensure `NEXT_PUBLIC_SUPABASE_URL` and keys are correct and that Supabase is healthy.
