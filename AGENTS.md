<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Correctness enforcement

The admin dashboard follows these rules so repeated fixes are enforced by the repository rather than remembered informally:

| Rule | Enforcement | Verification |
| --- | --- | --- |
| Repository-local agent skills are tooling, not application source | `eslint.config.mjs` ignores `.agents/**` | `npm run lint` has no tooling errors |
| Locale-dependent effects must declare their locale input | React Hooks exhaustive-deps lint rule; labels are computed inside effects where appropriate | `npm run lint` |
| Async page loaders must be stable and observable | Loaders use `useCallback`; effects depend on the callback, with abort/sequence guards for stale responses | `npm run lint`, frontend typecheck, and production build |
| API results must be validated before array operations | Route and client boundaries normalize arrays with `Array.isArray` before `.find`, `.map`, or `.reduce` | `npm run test:audit` and server typecheck |
| Dashboard aggregates must fail closed and use project-scoped money | Query batches check errors before responding; balance math is isolated in a typed helper | `server/npm run test:regression` and `npm run test:audit` |
| Project cancellation is one database operation | Supabase RPC updates status, tasks, assignments, and audit history atomically | `npm run test:audit`; apply `server/supabase/migration_cancel_client_project_rpc.sql` |
| Audit failures must not be silently ignored | Operations routes wrap async handlers and convert audit write failures into a safe 503 response | `npm run test:audit`, server typecheck |
| Attachment limits must match transport encoding | Shared constants validate decoded bytes and base64 payloads; JSON body limit accounts for base64 overhead | `server/npm run test:regression` |
| Long polling must work across Railway instances | Messaging changes endpoint polls shared storage instead of process-local listeners | `npm run test:audit` |
| Every admin change must preserve a safe failure path | UI actions expose loading/error states and retry paths; destructive flows require explicit guards | `docs/ADMIN_DASHBOARD_TEST_PLAN.md` |
| Frontend and API changes are verified together | Both projects have independent typechecks and production builds | `npm run typecheck`, `server/npm run typecheck`, `npm run build`, `server/npm run build` |

When a lint rule or typecheck catches a regression, fix the source pattern (callback stability, dependency ownership, or boundary validation) instead of adding a suppression. Any remaining warning must be documented with why the safer alternative is not suitable.
