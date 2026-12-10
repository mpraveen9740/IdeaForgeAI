# IdeaForge AI

IdeaForge AI helps students and builders turn their interests, skills, and constraints into practical project ideas and development plans. It combines AI-assisted discovery with originality research, proposal improvement, and versioned technical blueprints.

## Features

- Capture project requirements, including interests, skills, experience, team size, budget, and timeline.
- Generate and compare project ideas tailored to those requirements.
- Review originality reports informed by public research sources.
- Improve a selected idea while preserving its scope and research context.
- Create, compare, and finalize versioned development blueprints.
- Manage accounts and user-owned project data with Supabase Authentication and row-level security.

Originality reports are informational and do not guarantee legal originality, patentability, or freedom to operate.

## Technology

- React and TypeScript
- Vite and React Router
- Supabase Authentication, PostgreSQL, and Edge Functions
- Gemini for AI generation and Tavily for public-source research

## Requirements

- Node.js 22 or later
- npm
- A Supabase project
- Deno, if you want to run the Edge Function tests

## Run locally

Install dependencies and create a local environment file:

```powershell
npm install
Copy-Item .env.example .env.local
```

On macOS or Linux, use `cp .env.example .env.local` instead of `Copy-Item`.

Set the following values in `.env.local`:

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Your Supabase publishable key |

Start the development server:

```sh
npm run dev
```

The local environment file is ignored by Git. Never put a Supabase service-role key, Gemini API key, or other server-side secret in a `VITE_` variable or frontend code.

## Supabase configuration

### Database

Apply the SQL migrations in `supabase/migrations/` in numeric order (`001` through `006`) using the Supabase SQL Editor.

Alternatively, use the Supabase CLI from the project directory:

```sh
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

The migrations create the application schema and policies for recommendations, originality reports, improved proposals, and versioned development blueprints. Row-level security remains enabled.

### Authentication

Configure Supabase Authentication for your deployment:

1. Set the project’s site URL to your application URL.
2. Add your local and deployed application URLs to the allowed redirect URLs.
3. Configure email confirmation according to your project’s sign-in requirements.

After confirming their email, users are redirected to the application dashboard.

### Edge Function secrets

Set these secrets in **Supabase Dashboard → Edge Functions → Secrets**:

| Secret | Used for |
| --- | --- |
| `GEMINI_API_KEY` | Gemini API authentication |
| `GEMINI_MODEL` | Primary model for AI generation |
| `GEMINI_FALLBACK_MODEL` | Optional fallback model; use a different supported model |
| `TAVILY_API_KEY` | Public-source research for originality reports |

Use Gemini models that support structured JSON output. Keep these values in Supabase; do not add them to `.env.local`, commit them to the repository, or expose them to the browser.

### Deploy Edge Functions

After linking the CLI to your Supabase project, deploy the application functions:

```sh
npx supabase functions deploy generate-project-ideas
npx supabase functions deploy analyze-idea-originality
npx supabase functions deploy improve-project
npx supabase functions deploy generate-development-blueprint
```

When frontend environment variables change, restart the Vite development server.

## Deploy the frontend to Vercel

1. Push the project to GitHub, then import the repository from the Vercel dashboard.
2. Use the Vite defaults: `npm run build` for the build command and `dist` for the output directory.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the Vercel project’s environment variables for Production and Preview. Use the same values as your local `.env.local`; do not add server-side API secrets here.
4. Deploy the project. The Vercel rewrite in `vercel.json` sends app routes to the Vite entry point so React Router routes work on refresh.
5. Add the deployed Vercel URL to Supabase Auth’s site URL and allowed redirect URLs.

Vercel hosts the frontend. Supabase migrations, Edge Functions, and their secrets remain configured in Supabase.

## Typical workflow

1. Complete Project Discovery and generate project ideas.
2. Review an idea and request an originality report.
3. Improve the proposal using the report and save the preferred version.
4. Generate a development blueprint from the improved proposal.
5. Review blueprint versions and select the plan to use.

Generated proposals and blueprints are stored as separate versions. The original idea is preserved.

## Scripts and tests

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create a production build |
| `npm run lint` | Run Oxlint |
| `npm run preview` | Preview the production build locally |

Run the Edge Function tests with Deno:

```sh
deno test supabase/functions/generate-project-ideas/scoring_test.ts
deno test supabase/functions/improve-project/schemas_test.ts
deno test supabase/functions/generate-development-blueprint/schemas_test.ts
deno test supabase/functions/analyze-idea-originality/schemas_test.ts
deno test supabase/functions/analyze-idea-originality/research_test.ts
```

Live authentication, database persistence, and Gemini or Tavily requests require a configured Supabase project and valid server-side secrets.
