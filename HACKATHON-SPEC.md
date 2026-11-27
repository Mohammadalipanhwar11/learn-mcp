# Hackathon spec: my working reference

This is my own reference for the hackathon, so any new Claude session (or I) can pick up where we left off.
It is not a bootcamp file. The bootcamp's own rules live in `AGENTS.md`, `SUBMITTING.md` and each step's `README.md`; when they disagree with this file, they win.

## The event

- **Name:** Pakistan's First FDE Hackathon: Build and Sell MCP Apps (Panaversity, Zia Khan's team).
- **Dates:** started Friday 27 November 2026. **Submissions close Sunday 13 December 2026, 11:59 PM PKT.**
- **Task:** complete the bootcamp "Build and Sell MCP Apps: The CCDV-F Bootcamp Part I" (steps 01–21) in my fork.
  The steps are not practice: **each step is graded**, and the form asks for "the last step you completed".
- **Selection:** on merit: working features, security, understanding and defending my own code, business value.
  "An outstanding partial submission beats a rushed complete one."
- **Questions:** issues at https://github.com/panaversity/learn-mcp/issues (questions only, never secrets).

## My setup

- **Fork:** https://github.com/Mohammadalipanhwar11/learn-mcp (remote `origin`); bootcamp repo is `upstream`.
- **Local clone:** `~/Documents/learn-mcp`
- **Tools:** Node v24.11, npm 11.6, git 2.54, GitHub Desktop, Claude Desktop.
- **Accounts still needed:** Cloudflare (free, step 01), Neon (free Postgres at neon.tech, from step 05), ChatGPT with custom MCP servers (developer mode / Plugins), Stripe test mode (step 20).
- **Realistic target:** finish steps 01–04 well (with the step 04 defence video), then go as far as quality allows.

## Hard rules (from AGENTS.md / SUBMITTING.md)

1. **Claude never commits or pushes.** I review the diff, commit, tag and push myself in GitHub Desktop.
2. **Never open a pull request to `panaversity/learn-mcp`.**
3. **Never edit bootcamp files:** root `README.md`, `AGENTS.md`, `CLAUDE.md`, `SUBMITTING.md`, `.claude/skills/`, and the `README.md` inside each step folder. My notes go in `NOTES.md` in the step folder.
4. **Each step is self-contained** in its own folder, starting from a copy of the previous step's code
   (skip `README.md`, `NOTES.md`, `node_modules/`, `.wrangler/`, `dist/`, `.dev.vars`). Never import across step folders.
   Each step has its own `package.json`, wrangler config, `tsconfig.json`, lockfile.
5. **Each step deploys as its own Worker** named `learn-mcp-step-NN`, and stays live until graded.
6. **Secrets:** never commit `.dev.vars` or keys. Commit `.dev.vars.example` with placeholders. Production secrets via `wrangler secret put`. A leaked key must be rotated.
7. **Deploy only when I ask** (a deploy publishes a public URL).
8. From step 05: **one Neon branch per step** (`step-05`, `step-06`, ...).

## Tech stack (fixed, don't swap)

TypeScript strict · TypeScript 7 for type-checking only (`noEmit`), Wrangler/esbuild bundles · `wrangler types && tsc` as `typecheck` ·
`moduleResolution: "bundler"`, `isolatedModules`, `@types/node` · `compatibility_date` = day the step is created, **no `nodejs_compat` flag** ·
Cloudflare Workers · Streamable HTTP at `/mcp` · Cloudflare's stateless **`createMcpHandler`** (`agents/mcp/server`) + **MCP SDK v2**, handler created once at module level, a **new McpServer per request** in the factory, **never `McpAgent`** ·
Zod schemas on every tool input · tool annotations set · structured content + short text ·
KV for notes (steps 2–4) · Better Auth + D1 (step 4) · Neon Postgres + Hyperdrive + row-level security (5–7) · pgvector + Workers AI `bge-m3` (8) ·
MCP Apps React widgets (9) · Durable Objects (11) · Queues (12) · Workflows (13) · Stripe test mode (20).
Follow MCP spec **2026-07-28**: no sessions, no `initialize` handshake, no sampling/roots/logging/SSE.

## What every step submission needs (pushed to my fork)

- Code inside `step-NN-<name>/`
- `NOTES.md` in the step folder, **starting with the live `/mcp` URL** (plus defence video link at milestone steps)
- Screenshots `claude.png` and `chatgpt.png` in the step folder, showing the model calling the step's tool (crop private data)
- Tag `step-NN-done` on the step's last commit, pushed. Tags are final; fixes use `step-NN-done-v2`.
- The step's own "Submission checklist" in its README, all ticked.

**Grading per step:** /10, pass at 7. Claude works (2), ChatGPT works (2), builds what's asked (2), code quality (1), security & tenant isolation (2), NOTES.md (1).
**Automatic fail:** cross-company data access, committed unrotated secret, unreachable server URL, copied code.
**Defence videos** (pass/fail) at steps **04, 08, 10, 15, 18, 21**: up to 5 min (10 for capstone), my own voice, no AI script read aloud. Cover: it works; one tool end to end; one tenant-isolation decision; one change I made to something Claude proposed.
**Capstone (21):** /20, pass 14.

## Submission form (submit once, editable until the deadline)

https://forms.gle/u1m8F7UjDJxk3J9M6. Asks: name and contact, study place, roll/student ID, fork URL, last step completed, that step's live `/mcp` URL, latest defence video link.

## How I want Claude to reply

- **When I'm testing a tool** (for example "use the greet tool to say hello to Ali"): call the tool and show only its result.
  Don't add follow-up lines about screenshots, next steps, committing or tagging.

## Progress log

| Step | Status | Live /mcp URL | Tag pushed | Notes |
| --- | --- | --- | --- | --- |
| 00 Readiness | Tools OK; checks not formally done | n/a | no | not graded |
| 01 Hello world | Deployed and verified (27 Nov) | https://learn-mcp-step-01.panhwarali11.workers.dev/mcp | no | Claude + ChatGPT work, both screenshots saved. Left: user commits, tags `step-01-done`, pushes, submits form |

### Technical gotchas found so far

- Pinned versions that work together (step 01): `agents` 0.34.1, `@modelcontextprotocol/server` 2.4.0 (this is MCP SDK v2), `zod` 4.6.7, `wrangler` 4.168.0, `typescript` 7.0.2, `vitest` 4.1.12, `@cloudflare/vitest-plugin` 1.9.2 (`@cloudflare/vitest-pool-workers` is deprecated).
- 2026-07-28 requests need `_meta` (`io.modelcontextprotocol/protocolVersion`, `clientCapabilities`) and headers `MCP-Protocol-Version`, `Mcp-Method`, `Mcp-Name`.
- `createMcpHandler` rejects requests with no `Host` header (403). Set it in in-process tests.

### How to continue in a new session

0. Use the **`learn-mcp-hackathon` skill** (`~/.claude/skills/learn-mcp-hackathon/`): it has the full per-step routine.
   **Before moving to any next step, always check the other forks** (https://github.com/panaversity/learn-mcp/forks)
   with `~/.claude/skills/learn-mcp-hackathon/scripts/check-forks.sh` and report how others are doing.
1. Open Claude in `~/Documents/learn-mcp`. `CLAUDE.local.md` loads this file automatically.
2. Look at the progress log above, then read the next step's `README.md` and follow its "Build it with Claude Code" prompts in order.
3. Sync the fork first (GitHub: Sync fork → Update branch; then Fetch/Pull in GitHub Desktop).
4. Update this progress log at the end of each session.
