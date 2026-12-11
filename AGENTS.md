# Hibi Japanese

Read this root guide at the start of every session before working in this repository. Update it in the same change as any structural change to the layout, stack, data models, runtime boundaries, or conventions below. Before merging, check those sections against the incoming diff. If a structural change has already been merged and left the guide stale, update the guide before closing the merge task.

## Stack and layout

Hibi is an English-to-Japanese practice PWA. It uses plain HTML, CSS, and JavaScript ES modules in the browser, Node.js 22+ for development and tests, and one Cloudflare Worker for production. The Worker calls the OpenAI Responses API with structured outputs. The Node scripts run without installing app dependencies.

| Path | Responsibility |
| --- | --- |
| [`public/`](public/) | Browser UI, prepared curriculum and business dialogues, progress logic, furigana rendering, and the service worker. |
| [`server/`](server/) | Worker entry and Cloudflare Access checks in `index.js`. Tutor routes, prompts, schemas, and provider validation in `tutor.js`. |
| [`scripts/`](scripts/) | Local Node server and build. The build embeds browser assets and copies runtime modules into `dist/`. |
| [`test/`](test/) | Node test runner coverage for practice, tutor contracts, and Worker access. |
| [`docs/adr/`](docs/adr/) | Decisions on curriculum sourcing and device-local progress. |

## Data models

- [Curriculum and scenes](public/curriculum.js). A pattern has an ID, level, Irodori objective, grammar target, and scenes. Each scene has a stable ID, situation, context, English prompt, and Japanese reference. Generated variations keep the original scene and pattern IDs. [Business dialogues](public/business-dialogues.js) have no mastery target.
- [Learner profile](public/progress.js). The browser stores `hibi-practice-v1` with the current exercise and draft, attempt history, mastery and review state, prompt rotation, and Free practice state. Preserve compatibility with saved profiles and existing IDs.
- [Tutor feedback](server/tutor.js). Guided feedback uses `correct`, `alternative`, or `revise`, with English explanations, Japanese examples, and furigana metadata. Free practice has its own verdicts and natural Japanese output.

## Conventions

- Keep exercises grounded in the Irodori objective and social situation. Accept natural alternatives. Mastery credit requires correct use of the target pattern on first attempts in three distinct scenes. See [GLOSSARY.md](GLOSSARY.md) for terminology.
- When changing an offline asset, update the shell cache version and adjust the asset list if paths changed. When adding a Worker import, check the build copies it into `dist/`.
- Run `npm test` for code changes. Use `npm run dev` for local checks. Consult [PRODUCT.md](PRODUCT.md) and [DESIGN.md](DESIGN.md) for UI work and [README.md](README.md) for deployment.

## Do not

- Do not commit credentials or put API keys in browser assets. Keep secrets in the local environment or Cloudflare Worker secrets.
- Do not bypass Cloudflare Access or the Worker’s verified-email allowlist on production routes. Use the local dev server for unauthenticated testing.
- Do not render learner or tutor text as HTML. Render it as text and use the existing ruby renderer for furigana.
- Do not edit or commit generated `dist/` files. Change the source and rebuild.
- Do not add server-side learner storage or sync without an explicit product decision. Device-local progress is the current design.
