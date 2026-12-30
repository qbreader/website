# AGENTS.md

Guidance for AI agents working on the qbreader/website codebase. Read this fully before making changes — the repo has strong conventions and an unusual isomorphic architecture that are easy to violate if you pattern-match from typical Node/React projects.

## What This Project Is

[qbreader.org](https://www.qbreader.org) is a website for practicing quizbowl (competitive academic trivia). It offers:

- **Singleplayer practice** — tossups and bonuses read word-by-word in the browser, with buzzing, answer checking, and stat tracking. Runs entirely client-side.
- **Multiplayer rooms** — real-time rooms over WebSockets where players hear the same question and race to buzz.
- **A searchable question database** — tens of thousands of tossups/bonuses from real tournaments, stored in MongoDB.
- **Geoword** — a paid audio-based geography competition (Stripe integration).
- **User accounts** — stats, starred questions, email verification, leaderboards.

The production stack is Heroku + MongoDB Atlas. The server intentionally restarts daily at 8:00 AM UTC.

## Philosophy

These are the principles this codebase is built on. Work within them rather than against them.

1. **Boring, dependency-light JavaScript.** This is a plain ES-modules Node.js + vanilla-browser-JS project. There is no TypeScript, no framework on the server beyond Express, and React is used only on a handful of complex pages. Do not introduce new frameworks, build steps, or dependencies when the existing tools can do the job. A new npm package needs a strong justification.

2. **Types are documentation, enforced by discipline.** Types live in JSDoc comments (see `types.js` for the core `Tossup`/`Bonus`/`Packet`/`Set` typedefs). Keep existing JSDoc accurate on any function you touch (see Comments under Code Conventions before adding more). Do not add TypeScript.

3. **Validate at the boundary, trust inside.** Every HTTP query parameter is validated/coerced in `routes/` using `validate` and `rules` from `routes/validators/schema.js`. Functions in `database/` **assume their arguments are already type-correct** (though they may be logically wrong, e.g. a set name that doesn't exist). Never put type validation in `database/`; never skip it in `routes/`.

4. **Write once, run on both sides.** The quizbowl game engine in `shared/` runs unchanged in the browser (solo play) and on the server (multiplayer). Code in `shared/` must never import server-only (`fs`, `mongodb`, …) or browser-only (`document`, `window`, …) dependencies. This isomorphism is the most valuable property of the architecture — protect it.

5. **Small files, one job each.** Database functions are one-per-file (`get-tossup.js`, `create-user.js`). Routes mirror the URL structure one-per-file, except that the tossup and bonus versions of one endpoint may share a file (`routes/auth/stars/star.js`). Follow this granularity; don't create grab-bag utility files.

6. **Match the house style exactly.** Lint (ESLint with `neostandard`) is a hard CI gate. Beyond lint, follow the naming and ordering conventions below — consistency is valued over personal preference.

7. **Verify in proportion, and report honestly.** There is no automated test suite. Lint and build every code change; run the app when it's worth the time (see Verification expectations). Say what you did and didn't verify.

8. **One source of truth; decisions live in pure functions.** Logic that filters, ranks, scores, summarizes or decides goes in a pure function: data in, data out, with no `fetch`, database or `document` (e.g. `server/geoword/merge-buzzes.js`, `shared/geoword-scoring.js`). Routes and page scripts do the reads and writes: read the data, pass it to the function, then write the result. Use judgment for small cases: a one-line condition or filter, or a ternary that picks a label or link, can stay inline when nothing else needs the same answer. Don't split plain DOM building out just for the sake of it. Call the function that already makes a decision rather than reimplementing it somewhere convenient (a Mongo pipeline, the client, another module). If two places must agree, changing one should never require remembering to change the other: derive one from the other, or have both call a shared function. Compose small functions instead of adding flags or branches to large ones. The exception is the room and client class hierarchies, which are built on inheritance and mixins on purpose: extend them in that style (e.g. a new mixin like `VotekickMixin`) rather than restructuring them.

## Repository Layout

```
app.js                 Express app assembly (middleware, session, security headers)
server.js              Entry point: HTTP server + WebSocket server
types.js               JSDoc typedefs for core question data shapes

client/                Everything served to the browser (static, no server code)
  play/                Game pages: tossups/, bonuses/, solo-full/, mp/ (multiplayer), geoword/
    common/            Client classes and DOM helpers shared by the game pages
    solo/              Room and client classes for singleplayer
  db/                  Question database explorer (React)
  scripts/             Shared client utilities, api wrappers, React components
  user/                Account pages (login, signup, stats, stars)
  admin/, settings/, about/, tools/  Misc pages

ssi/                   HTML fragments injected server-side (nav, head, modals); not served statically

shared/                Isomorphic game engine + constants (client AND server)
  rooms/               Room.js → QuestionRoom.js → TossupRoom.js / BonusRoom.js / TossupBonusRoom.js
  protocol/            Message type constants, one file per room layer
  Player.js, Team.js, CategoryManager (category-manager.js), categories.js

routes/                Express routers; folder structure mirrors URL structure
  api/                 Public JSON API (/api/tossup, /api/query, …)
  auth/                Account endpoints (login, signup, password reset, stars)
  validators/          Query-param validation helpers (int, enum, string, …)
  ssi-middleware.js    Injects ssi/ fragments into served HTML

database/              All MongoDB access, one function per file, grouped by what it works on
  databases.js         MongoClient connection (top-level await on import)
  qbreader/            Question data (three databases: qbreader,
  account-info/         account-info, geoword — each folder has a
  geoword/              collections.js exporting its collections)

server/                Remaining server-only code
  multiplayer/         WebSocket room server (wraps shared/ room classes)
  moderation/          IP bans, username filtering, profanity checks
  authentication.js    Password hashing, JWTs, email verification tokens

scss/                  Source styles → compiled to client/style.css via sass
tools/                 Operator CLI scripts (upload sets, backups, migrations)
docs/                  Static assets served by GitHub Pages (not documentation)
.github/CONTRIBUTING.md  Human contributor guide — the conventions there apply
```

Routing example: `routes/api/packet.js` handles `/api/packet`; `routes/api/index.js` handles `/api`. Static files are served from `client/` by express.static with `.html` extension inference, plus `node_modules/` and `shared/` are served statically (client code imports Bootstrap and shared modules by URL path).

## The Game Engine (read before touching gameplay)

The core abstraction is a **Room** that receives typed messages and emits typed messages, defined in `shared/rooms/` with the message types in `shared/protocol/` (see the naming convention in `shared/protocol/room.js`):

- `Room` — players, sockets, timer, `message()` dispatch, `emitMessage()` broadcast.
- `QuestionRoom` — query settings (set, categories, difficulties), question fetching.
- `TossupRoom` / `BonusRoom` / `TossupBonusRoom` — game-mode logic (buzzing, reading speed, scoring), built partly via mixins (`TossupRoomMixin`).

**Solo play** (pages in `client/play/tossups/`, `bonuses/`, `solo-full/`; classes in `client/play/solo/`): the room class runs *in the browser* (`SoloTossupRoom`), wired to a fake socket object whose `sendToServer` calls `room.message(...)` directly and whose `send` calls the client's `onmessage`. No server round-trips during gameplay.

**Multiplayer** (`server/multiplayer/`): `ServerTossupBonusRoom` etc. extend the same shared classes, adding persistence, moderation, vote-kick, and real WebSocket sockets (`handle-wss-connection.js`). The browser side (`client/play/mp/`) uses a real WebSocket with the same message protocol.

Client counterparts live in `client/play/common/` (`Client` → `QuestionClient` → `TossupClient` → …), with solo subclasses in `client/play/solo/` and the multiplayer one in `client/play/mp/`: they receive room messages and update the DOM. When you add a message type, you must handle it in the room class (game state), the client class (DOM), and — for multiplayer — confirm it serializes over the wire (10 KB max WebSocket payload).

## Build, Run, Verify

```sh
npm install
npm run build        # webpack (.jsx → .min.js) + sass (scss → client/style.css)
npm start            # serve on localhost:3000
npm run lint         # eslint --fix (CI runs it without --fix)

npm run webpack -- --watch   # rebuild .jsx on change
npm run sass -- --watch      # rebuild .scss on change
```

Requirements and gotchas:

- **`.env` is required.** `MONGODB_USERNAME`/`MONGODB_PASSWORD` (or `MONGODB_URI`) must point at a MongoDB instance with the qbreader data; credentials for the real read-only DB come from the maintainer (see CONTRIBUTING.md). `databases.js` uses **top-level await** — merely importing anything that touches `database/` connects to MongoDB, so the server won't boot without a reachable DB. Other env vars: `SECRET`, `SALT`, `SECRET_KEY_1`, `SECRET_KEY_2` (required in production, defaulted in dev), `EMAIL_USERNAME`/`EMAIL_PASSWORD`, `STRIPE_SECRET_KEY`/`STRIPE_SIGNING_SECRET`, `HEROKU_API_TOKEN`/`HEROKU_APP_NAME` (the admin page's deploy button), `BASE_URL`, `PORT`, `NODE_ENV`.
- **Build artifacts are gitignored.** `**.min.js`, `**.css`, `**.css.map` are never committed. If a page looks broken or unstyled, run `npm run build` first. Never edit a `.min.js` or `client/style.css` directly — edit the `.jsx` or `scss/` source.
- React pages are only the six webpack entries in `webpack.config.js` (tossups, bonuses, mp room, db explorer, frequency list, category reports). Everything else is plain JS/HTML served as-is — **plain `.js` client files are not transpiled or bundled**, so they must be valid browser ES modules as written.
- Some client files import directly from CDNs (e.g. `qb-answer-checker` from jsdelivr in `client/scripts/api/index.js`); this is intentional.
- HTML pages use a homegrown SSI system: `<!--#include virtual="/ssi/nav.html" -->` comments are replaced server-side (`routes/ssi-middleware.js`) with fragments from the top-level `ssi/` folder (not served statically; every `.html` file in it is picked up automatically). New pages should include `head.html` and `nav.html` the same way.

### Verification expectations

Lint must pass (`npm run lint` — it auto-fixes most issues), and code changes must build (`npm run build`). Documentation-only changes need neither.

Runtime testing (running the server, loading pages, driving a browser) is optional and must never block a change:

- **Skip it for simple changes** such as renames, moving or inlining code, deleting dead code, and copy or style tweaks.
- **Use it when behavior changes** in a way lint and build can't check, such as gameplay logic or a new endpoint. Keep it to the affected page, endpoint or flow; for changes in `shared/`, that may mean both solo and multiplayer.
- **Time-box it** to a few minutes, with a timeout on every command. If it hangs, fails for environmental reasons (database, browser, ports) or needs elaborate setup, stop. Don't keep retrying or debugging the test harness.
- **Never hold work back for it.** Finish what was asked, including any commit or push, and state what wasn't verified.

## Code Conventions

- **Style**: [neostandard](https://github.com/neostandard/neostandard) with semicolons — 2-space indent, single quotes. See `eslint.config.js`. CI fails otherwise.
- **Guard statements**: keep a short `if` guard on one line when it fits, e.g. `if (!user) { return; }`, not a multi-line block. Use the multi-line form only when the body has multiple statements or the line would be too long.
- **Modules**: ESM everywhere (`"type": "module"`).
- **Named arguments**: when a function takes multiple parameters whose types are not unique (e.g. two strings or two numbers), take them as a single destructured object (`function f ({ username, email })`) instead of positional arguments.
- **Alphabetical order**: list object fields, destructured parameters and function arguments alphabetically when no other order is more meaningful. A natural order wins when there is one, such as an identifier first or a large nested field last.
- **Naming**: kebab-case filenames for modules (`get-random-name.js`); PascalCase filenames for classes (`TossupRoom.js`). A class with a **lowercase name consists of all static methods** (e.g. `api`, `account`); a **capitalized class is meant to be instantiated**.
- **Pages**: every page is a folder with an `index.html`, next to its `index.js` (or `index.jsx`) and any helpers only it uses. Link and import with paths that account for the trailing slash.
- **Client file ordering** (top to bottom): imports → global variables → function definitions → DOM event listeners → other code.
- **DOM**: Think hard before using `innerHTML` with user-influenced input — multiplayer room names are restricted to `[A-Za-z0-9_-]` on the server; don't create new unsanitized paths.
- **Styling**: prefer native Bootstrap 5 components and utility classes (`d-none d-md-block`, `flex-shrink-0`, `text-body-secondary`, `table-active`) over custom CSS. Before adding a rule to `scss/`, check that no Bootstrap class or existing rule (including inherited ones) already does it. For responsive behavior, use Bootstrap's breakpoints rather than custom media or container queries. If custom CSS is still needed, use Bootstrap's variables and mixins, and add a comment saying why a class wasn't enough.
- **Routes**: validate every argument the route reads (not just the most relevant one, e.g. `packetName` as well as the value being set) with one `validate(req.query, { ... })` call using `rules` from `routes/validators/schema.js`, e.g. `rules.int({ defaultValue, lowerBound, upperBound })`, `rules.boolean()` or `rules.enum.questionType`. It returns a new object and leaves `req.query` alone. Don't call the per-field validators (`validateInt`, …) directly or hand-parse a query param, and add a separate parameter instead of overloading a value (`allTime=true`, not `year=all`). Validators coerce, clamp, and default rather than reject where sensible. Return proper status codes: 400 for invalid input, 404 for not found, JSON bodies for data.
- **Middleware**: give middleware its own `router.use(requireUser);` line ahead of the handlers, rather than passing it as an extra argument (`router.use(requireUser, handler)` or `router.post('/', requireUser, handler)`).
- **Responses**: `return` whenever you send a response in Express code (`return res.sendStatus(404);`, `return res.json(data);`), so that nothing runs after the response is sent and a later `res.send` cannot throw "headers already sent".
- **Database**: one exported function per file; always JSDoc the parameters and return type (an exception to the Comments rule below); get collections from the folder's `collections.js`.

### Readability

The maintainer reads every line of a diff they review, so write what a person would write by hand.

- **Comments**: don't add them by default; use clearer names and structure instead. Comment only what is truly non-obvious, in one short line. Don't add JSDoc that restates a name, a signature or a `@returns` anyone can infer. For a complicated shape, define a `@typedef` or give each field its own line.
- **Plain over dense**: avoid multi-line ternaries, `[, value]` destructuring, `Object.entries`/`Object.fromEntries` round trips and clever chains. Name an intermediate value when an expression is hard to read.
- **Don't over-abstract**: inline a trivial helper, constant or variable that is used once and adds no meaning. A function or file is worth it when it does a separate job, such as keeping logic apart from reads and writes (Philosophy 8) or letting a reviewer skim it. Don't add options, default arguments or callbacks that no caller needs.
- **Descriptive names**: a name should say what the thing does without a comment, e.g. `getPacketNamesForSetStats`, not `getCountedSetPacketNames`.
- **No impossible cases**: don't guard against states the data can't be in (every packet has a set) or add error handling nothing needs. This doesn't relax validation in `routes/`.
- **Match other files**: before writing something, see how the codebase already does that job, including existing helpers such as `escapeHTML`.

## Boundaries and Cautions

- **Don't touch money or auth casually.** `routes/api/webhook.js` (Stripe, uses raw body parsing mounted *before* `express.json()` — order matters), `server/authentication.js`, and `database/geoword/` payment code should only change when the task explicitly requires it.
- **Rate limiting and moderation exist for a reason** (`server/RateLimit.js`, `server/moderation/`). Don't loosen limits, ban logic, or the 10 KB WebSocket max payload as a side effect.
- **Deprecated API routes** (`routes/api/deprecated/`) are kept for external consumers. Don't delete or change their behavior.
- **The answer checker is a separate package** ([qb-answer-checker](https://github.com/qbreader/qb-answer-checker)). Answer-judging bugs are usually fixed there, not here.
- **`docs/` is not documentation** — it's static assets for GitHub Pages. Real contributor docs are `README.md` and `.github/CONTRIBUTING.md`.
- **`docs/global.js` goes live on merge**: `ssi/head.html` loads it from GitHub Pages, so edits reach users without a server redeploy.
- The MongoDB data itself is shared infrastructure. Tools in `tools/` mutate the live database — never run them speculatively.

## How to Approach a Task

1. **Locate by URL.** Given a page or endpoint, the file is where the URL says it is: `/api/query` → `routes/api/query.js`; `/play/tossups` → `client/play/tossups/`.
2. **Trace the layer boundary.** Route → validator → database function, or client → room message → client handler. Make your change at the correct layer.
3. **Check `shared/` impact.** If your change touches anything in `shared/`, it affects solo play, multiplayer, and possibly the server simultaneously.
4. **Search before writing.** Search for the data and the decision involved (e.g. the collection and fields, or "has this user finished the packet"), not only the function name you have in mind. In the PR description, list what you reused and any similar code you left alone.

## Answering Questions

A question ("is there a simpler way?", "why is this here?") asks for an answer: give an honest one, including "no, keep it", and change code only if asked. Check the code before claiming what it does. The database has indexes that the code doesn't create, so ask before assuming a constraint is missing.

## Pull Requests

The maintainer reviews the final diff, not the commits.

- One independent change per PR. Don't stack PRs that don't depend on each other.
- Keep the diff minimal and idiomatic: no unrelated reformatting, moves or renames.
- When changing a stacked PR, push to the one under review (usually the bottom) and reply right away. Then update the PRs above it in the background, and report again when that's done. Don't wait for CI to pass.
- For a large change, separate what needs close review from what can be skimmed, either as two stacked PRs (the one to review as the base) or as separate files.
