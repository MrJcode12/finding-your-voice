# Finding Your Voice

A real-time, empathic voice coaching app for kids (ages ~9–13). Users
talk to a voice companion named "Kai" through [Hume's Empathic Voice
Interface](https://dev.hume.ai/docs/empathic-voice-interface-evi/overview),
and afterwards [Anthropic Claude](https://docs.anthropic.com/) reads the
transcript and generates a gentle reflection scorecard — the bravest
question they asked, what took courage, one small thing to try tomorrow.

![preview](preview.png)

> Built on top of Hume's Next.js EVI starter, with significant additions:
> custom design system, personalization flow, session capture + scorecard,
> typing-interstitial with scorecard prefetch, mic toggle, Hume-initiated
> disconnect handling, in-memory rate limiting, and Playwright E2E tests.

For a deeper read, see [`ARCHITECTURE.md`](./ARCHITECTURE.md) (end-to-end
design), [`LEARN.md`](./LEARN.md) (interview-prep walkthrough), and
[`LEARNINGS.md`](./LEARNINGS.md) (retrospective).

---

## Tech stack

- **Next.js 16** (App Router, React Server Components)
- **React 19**
- **Tailwind v4** + a tokenized in-house design system
  (`components/fyv/`, `app/fyv-tokens.css`)
- **Hume EVI** via `@humeai/voice-react`
- **Anthropic Claude** (Sonnet 4.6) via `@anthropic-ai/sdk`
- **Playwright** for E2E testing

---

## Run it locally

```bash
# 1. clone
git clone <your-fork-url> finding-your-voice
cd finding-your-voice

# 2. install
npm install

# 3. environment
cp .env.example .env        # if present; otherwise create .env manually
# fill in the required keys — see below

# 4. run
npm run dev                 # http://localhost:3000
```

### Environment variables

Create `finding-your-voice/.env` with:

| Variable | Required | Purpose |
| --- | --- | --- |
| `HUME_API_KEY` | yes | Server-side. Used to mint an EVI access token. Get from [Hume API keys](https://app.hume.ai/keys). |
| `HUME_SECRET_KEY` | yes | Server-side. Paired with `HUME_API_KEY`. |
| `ANTHROPIC_API_KEY` | yes (for `/scorecard`) | Server-side. Powers `POST /api/scorecard`. Get from [Anthropic Console](https://console.anthropic.com/). |
| `SUPPLEMENTAL_LLM_API_KEY` | optional | If set, `setLlmKeyForChat` attaches this key to the Hume session (BYO LLM). |
| `NEXT_PUBLIC_HUME_CONFIG_ID` | optional | Loads a specific Hume config (prompt, voice, etc.). |
| `NEXT_PUBLIC_ENABLE_E2E_HOOKS` | optional | Turns on `window.__voice*` test globals. Also unlocks `/api-key` and `/session-settings` debug routes. Leave unset in production. |
| `TEST_HUME_API_KEY` | for tests | Playwright-only override; lets the test suite use a separate Hume project. |
| `TEST_HUME_SECRET_KEY` | for tests | Pair for `TEST_HUME_API_KEY`. |

**None of the secret-side keys are ever exposed to the browser.** Only the
`NEXT_PUBLIC_*` ones ship to the client bundle, and those are intentionally
non-sensitive.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Next dev server on `:3000`. |
| `npm run build` | Production build. |
| `npm run start` | Serve the built app (required before `npm test` if you run Playwright manually). |
| `npm run lint` | ESLint 9 + `eslint-config-next`. |
| `npm test` | Playwright E2E (chromium). Auto-runs `npm run build && npm run start` and injects `NEXT_PUBLIC_ENABLE_E2E_HOOKS=true`. |
| `npx playwright test tests/voice-react.spec.ts -g "name"` | Run a single test by name. |

---

## Project structure

```
finding-your-voice/
├── app/                                  Next.js App Router pages + API
│   ├── page.tsx                            Landing
│   ├── start/page.tsx                      Personalization (name, Kai name, accent)
│   ├── session/page.tsx                    Server-mints Hume token → ChatLoader
│   ├── closing/page.tsx                    Typing interstitial + scorecard prefetch
│   ├── scorecard/page.tsx                  Reflection UI
│   ├── api-key/page.tsx                    E2E-only (gated by NEXT_PUBLIC_ENABLE_E2E_HOOKS)
│   ├── session-settings/page.tsx           E2E-only
│   ├── api/
│   │   └── scorecard/route.ts              POST: Claude call + structured-output parse
│   ├── actions/
│   │   └── set-llm-key.ts                  Server Action: attach BYO LLM key via Hume control plane
│   ├── layout.tsx                          Root layout
│   ├── error.tsx                           App-wide error boundary
│   ├── globals.css                         Imports fyv-tokens + Tailwind
│   └── fyv-tokens.css                      Design tokens (fonts, colors, accent remap)
│
├── components/
│   ├── ChatLoader.tsx                      Client gate; dynamic-imports Chat with ssr:false
│   ├── Chat.tsx                            Wraps VoiceProvider; wires onMessage → set-llm-key
│   ├── fyv/                                Design system primitives
│   │   ├── Button.tsx, TextLink.tsx, Input.tsx, Badge.tsx, Card.tsx
│   │   ├── Caps.tsx, Eyebrow.tsx, BackButton.tsx, Wordmark.tsx
│   │   ├── Waveform.tsx                    The breathing/listening mic visual
│   │   ├── AmbientOrbs.tsx                 Soft background ornament
│   │   └── index.ts                        Barrel export
│   ├── session/
│   │   ├── SessionSurface.tsx              Orchestrator: owns useVoice(), wires children
│   │   ├── SessionStartScreen.tsx          Pre-connect CTA + mic permission copy
│   │   ├── SessionTopBar.tsx               Top-right: breathing dot + "end session"
│   │   ├── HeroWaveform.tsx                FFT visualizer + status copy
│   │   ├── TranscriptRibbon.tsx            Last 3 turns, subtle bottom strip
│   │   ├── MicControl.tsx                  Bottom-right mic mute toggle + dot
│   │   └── useVoiceSession.ts              Derived hooks: useTranscript, useThinking
│   └── ui/                                 Legacy shadcn primitives (kept for compat)
│
├── lib/
│   ├── evi-auth.ts                         Hume token mint (server-only)
│   ├── evi-types.ts                        Discriminated-union credential types
│   ├── rate-limit.ts                       Sliding-window in-memory limiter
│   └── client-ip.ts                        Header-priority IP extraction
│
├── utils/
│   ├── fyv-profile.ts                      localStorage hooks (accent, name, kaiName)
│   ├── session-capture.ts                  Snapshot + scorecard cache + pushback detection
│   ├── e2e-hooks.ts                        window.__voiceEvents/__voiceStatus contract
│   ├── session-settings.ts                 E2E session-settings preset
│   └── index.ts                            Barrel export
│
├── tests/
│   └── voice-react.spec.ts                 Playwright E2E
│
├── public/                                 Static assets
├── ARCHITECTURE.md                         End-to-end design doc
├── LEARN.md                                Concept-by-concept walkthrough
├── LEARNINGS.md                            Retrospective
├── README.md                               This file
├── eslint.config.mjs                       ESLint 9 flat config
├── playwright.config.ts                    Playwright config
├── tailwind.config.ts                      Tailwind v4 config
├── tsconfig.json                           TS config (@/* alias → .)
└── package.json
```

**Path alias.** `@/*` resolves to `finding-your-voice/*` (see `tsconfig.json`).

---

## How it flows

```
/              →  /start          →  /session        →  /closing       →  /scorecard
marketing       personalize        live voice         typing +           reflection
                (localStorage)     (Hume WebSocket)   scorecard
                                                      prefetch
```

1. **`/start`** writes `fyv-accent`, `fyv-name`, `fyv-kai-name` to
   `localStorage`.
2. **`/session`** is a Server Component that mints a short-lived Hume access
   token and hands it to `ChatLoader` (client, dynamic-imported with
   `ssr: false`). `ChatLoader` wraps `Chat`, which wraps `SessionSurface`
   under `VoiceProvider`.
3. End-of-session — either the user clicks *end session* **or** Hume hangs
   up on its own — snapshots `messageHistory` to `localStorage` and pushes
   to `/closing`.
4. **`/closing`** types a two-line affirmation while `POST /api/scorecard`
   runs in parallel; navigates to `/scorecard` once both finish.
5. **`/scorecard`** reads the cached Claude response from `localStorage`
   and renders the reflection UI.

See `ARCHITECTURE.md` § 4 for the full flow.

---

## Known bugs & incomplete pieces

Honest list. In rough priority order.

### Known gaps

- **"Save to my journal" link is a no-op.** The link on the scorecard is a
  placeholder. There's no persistence layer beyond `localStorage` right now;
  hooking this up requires auth + a DB. This is intentional — the app ships
  without auth — but it's not implemented.
- **No multi-session history.** Each new session overwrites the previous
  snapshot (`fyv-last-session` and invalidates `fyv-last-scorecard`). There
  is no "past sessions" view. Same root cause as above.
- **Audio recordings are not persisted.** Hume's EVI doesn't expose audio
  blobs by default, and we don't buffer locally. The transcript is enough
  for the scorecard, but if the product wants a voice-replay feature it's
  additional work.
- **Network errors during a session are silent to the user.** If the
  WebSocket drops mid-conversation, `status.value` flips and the
  Hume-disconnect effect routes to `/closing` — same as a graceful hangup.
  The user doesn't get told *why* the session ended.

### Known rough edges

- **Rate limiter is in-memory.** On a multi-instance deploy (Vercel
  serverless cold starts, multi-pod containers) the effective limit becomes
  "per instance per IP." Sufficient as a circuit breaker; not a hard
  guarantee. The `check()` interface is narrow so swapping to
  `@upstash/ratelimit` is a one-file change. See `lib/rate-limit.ts`.
- **In `next dev`, there's no proxy → every request's IP collapses to
  `"unknown"`.** Everything shares one rate-limit bucket locally. That's why
  I removed the `/session` page limit (it kept locking me out while
  testing). Not a bug in production, but worth knowing.
- **Playwright tests use a real Hume key.** `TEST_HUME_API_KEY` must be set
  or the E2E suite won't run. There is no offline mock.
- **Claude structured-output is defended, not strict.** The route parses
  between the first `{` and the last `}` and normalizes enums. In the rare
  case the model returns something truly unparseable, it returns a 502 and
  the scorecard page shows an error card with a "try again" link. There is
  no retry-with-different-prompt logic.
- **Pushback detection is regex-based.** `isPushback()` in
  `utils/session-capture.ts` catches phrases like "I don't think" and "I
  disagree" — it's advisory, fed into Claude's prompt, but Claude ultimately
  decides. Regex will miss sarcasm, implicit pushback, and kid-idiom
  variants. Claude is the source of truth for the displayed count.
- **Two design-system layers coexist.** `components/fyv/` is the active
  primitives. `components/ui/` is the older shadcn layer, kept around for
  backwards compatibility with any remaining consumers (the old
  `Button` / `Toggle` from the Hume starter). Intentional for now,
  removable once all consumers migrate.
- **Legacy debug routes.** `/api-key` and `/session-settings` are guarded
  by `notFound()` behind `NEXT_PUBLIC_ENABLE_E2E_HOOKS`. They're
  E2E-only helpers — don't enable that flag in production.

### Stuff I'd do next if I had another day

- Swap the rate limiter to Upstash Redis (keep the interface).
- Add a visible "connection lost — the app will reconnect" toast when
  `status.value` flips to `"disconnected"` unexpectedly.
- Stream the Claude response so the scorecard can populate fields as they
  arrive, rather than all-at-once after the fetch.
- A minimal `/journal` route backed by auth + SQLite/Postgres so "save to
  my journal" does something.

---

## About `git push origin design-1` returning 500

Different error from the `403` you hit earlier. `500` is GitHub's side, not
ours:

- **403** = authenticated, but the account can't push to that repo
  (permissions issue).
- **500** = GitHub accepted your request but its own server errored while
  processing the push.

Common causes for a push `500`, in order of likelihood:

1. **Transient GitHub outage.** Just retry. Check
   [githubstatus.com](https://www.githubstatus.com/) — if Git Operations is
   yellow/red, wait a few minutes and push again.
2. **Push is too large or times out.** If you've accumulated a lot of
   commits or a large file snuck in, the server can hit an internal limit.
   Try:
   ```bash
   git push origin design-1 --verbose
   ```
   Look at the output right before the 500 — if it's hanging on a large
   object, you likely committed something big (check `git rev-list --all
   --objects | awk '{print $1}' | git cat-file --batch-check | sort -k3 -n
   | tail -20`).
3. **A bad pack on the server side.** Occasionally GitHub's server fails
   to write a pack and returns 500. Retry usually fixes it. If it keeps
   happening, try:
   ```bash
   git repack -a -d
   git push origin design-1
   ```
4. **Network flakiness between you and GitHub.** Tethered connections,
   corporate VPNs, and flaky Wi-Fi can all produce 500s if the upload
   stalls. Try a different network.
5. **SSH alternative.** If HTTPS keeps failing, switching to SSH sometimes
   sidesteps whatever proxy is upset:
   ```bash
   git remote set-url origin git@github.com:MrJcode12/finding-your-voice.git
   git push origin design-1
   ```

One caveat given your earlier `403`: the remote still points at
`MrJcode12/finding-your-voice`. If your goal is to push to *your own*
fork under `jerichogabarda`, repoint the remote first (see the steps from
the earlier conversation). A `500` on a repo you can't write to is just
GitHub failing in a different way at the same unreachable target.

**TL;DR:** retry once, check
[githubstatus.com](https://www.githubstatus.com/), and if it keeps failing
try SSH.

---

## Credits

Built on Hume's [Next.js EVI Starter](https://github.com/humeai/hume-api-examples),
extended heavily.
