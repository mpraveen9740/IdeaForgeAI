# IdeaForge AI

IdeaForge AI is a project-idea discovery application built with React, TypeScript, Vite, React Router, Lucide icons, and Supabase.

## Getting started

```sh
npm install
Copy-Item .env.example .env.local
npm run dev
```

## Available scripts

- `npm run dev` — start the Vite development server
- `npm run build` — type-check and create a production build
- `npm run lint` — run Oxlint
- `npm run preview` — preview the production build locally

## Supabase setup

1. Create a Supabase project and copy its project URL and **publishable** key into `.env.local` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Never put a secret or service-role key in a `VITE_` variable.
2. Apply [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql), [`supabase/migrations/002_ai_recommendations.sql`](./supabase/migrations/002_ai_recommendations.sql), [`supabase/migrations/003_generation_model_provenance.sql`](./supabase/migrations/003_generation_model_provenance.sql), [`supabase/migrations/004_originality_reports.sql`](./supabase/migrations/004_originality_reports.sql), [`supabase/migrations/005_improved_projects.sql`](./supabase/migrations/005_improved_projects.sql), and [`supabase/migrations/006_development_blueprints.sql`](./supabase/migrations/006_development_blueprints.sql) in the Supabase SQL Editor. Alternatively, initialize/link the Supabase CLI (`supabase init`, then `supabase link --project-ref <project-ref>`) and run `supabase db push`. The migrations add complete idea details, evaluation scores, generated-model provenance, originality reports, versioned improved proposals, and versioned development blueprints with authenticated persistence. They do not disable or bypass row-level security.
3. Configure Supabase Auth email confirmation and the allowed redirect URL to include your local/deployed app origin. Signup redirects confirmed users to `/dashboard`.
4. In Supabase Dashboard → Edge Functions → Secrets, set `GEMINI_API_KEY`, `GEMINI_MODEL`, and `GEMINI_FALLBACK_MODEL` for recommendation generation. For originality analysis, also set `TAVILY_API_KEY`. Select two distinct Gemini models that support structured JSON output (`responseMimeType` and `responseSchema`); for example, use `gemini-2.5-flash` as the primary if it is available to your project, and select a different supported model as fallback. The fallback secret is optional for backward compatibility, but must be set to enable fallback. These are server-side secrets; never add them to `.env.local`, a `VITE_` variable, or frontend code. Both Edge Functions use the caller's bearer token and do not use a service-role key.
5. After initializing and linking the Supabase CLI project, deploy the functions with `supabase functions deploy generate-project-ideas`, `supabase functions deploy analyze-idea-originality`, `supabase functions deploy improve-project`, and `supabase functions deploy generate-development-blueprint`.
6. Restart the Vite server after changing frontend environment variables. Sign in, complete Project Discovery, and select **Generate project ideas** to exercise recommendation generation. On an idea's details page, select **Check Project Originality** to run public search and AI comparison. From the completed report select **Improve My Project** to create a scoped proposal; each regeneration creates a new version, and **Save Improved Version** marks the selected version as saved. From an improved proposal, select **Start Building** to generate a versioned technical blueprint scoped to the project's recorded requirements. Finalizing a blueprint atomically marks it as the selected version for that improved proposal.

Dashboard, discovery, recommendation, idea-detail, originality-report, improved-project, and development-blueprint routes require an authenticated session. Each project brief, idea, improved proposal, and blueprint is verified against the signed-in user before its Edge Function reads it. Gemini output is schema-validated before scoring or persistence. Originality reports preserve source snippets and URLs, validate model source IDs against backend search results, and are protected by owner-scoped row-level security plus a unique user/idea constraint. Improved proposals are tied to the caller's idea and latest research report, retain validated source references, respect MVP time limits, and use per-request idempotency keys plus unique version constraints. Development blueprints are tied to a caller-owned improved-project version, validated for team and timeline feasibility, persisted as separate versions, and finalized through an authenticated RLS-respecting database function. The original generated idea is never updated.

## Recommendation tests

Run the deterministic recommendation tests with `deno test supabase/functions/generate-project-ideas/scoring_test.ts`, proposal validation tests with `deno test supabase/functions/improve-project/schemas_test.ts`, and blueprint validation tests with `deno test supabase/functions/generate-development-blueprint/schemas_test.ts`. `npm run build` type-checks and builds the frontend; `npm run lint` runs Oxlint across the workspace. End-to-end authentication, ownership, Tavily/Gemini calls, database persistence, and version behavior require the migrations and functions to be deployed with valid Supabase, Tavily, and Gemini configuration; the repository does not include credentials or mock provider responses. Public-source analysis is not a guarantee of originality, patentability, or legal distinctness.
