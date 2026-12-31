# AGENTS.md — CX Agent Back Office (POC)

Antigravity reads this file at the start of every session. It is the single source of truth for this
project. If the team changes a decision, update this file in the same change.

## 1. What we are building

A web app where CX management, team leads (TLs) and trainers track new and existing CX staff: their
details, system accesses, skills and trainings. Agents can view their own record.

This is a **proof of concept (POC)** to convince our AI council to fund a proper build. Everything uses
**mock data**. Later, much of the data will come from other systems via APIs, so all data access must stay
in one place (`src/shared/data/`) and be easy to swap out.

**The most important rule:** there is ONE central database. Every tab reads and writes the same records.
If a trainer ticks "KYC" on an agent, every tab shows it immediately (use real-time listeners).

## 2. Who you are working with

Three people build this app. All are **new to coding**, but good at working with AI assistants.

- **The project owner** builds the shared foundation, the Admin tab and the Team Lead tab.
- **Lauren** (CX management) builds the Team Lead and Agent tabs, and may help on the Trainer tab.
- **David** (trainer) designs and builds the Trainer tab his own way.

How to behave:

- Explain what you are about to do in plain English before doing it. Avoid jargon, or explain it in one line.
- Work in small steps. After each step, say how to see the result (which URL, what to click).
- Ask before installing software, deleting files or running anything that cannot be undone.
- Run the app and fix errors before saying a step is done. `npm run build` must pass with no TypeScript errors.
- When something fails, say what went wrong in plain words and what you will try next.

## 3. Folders and ownership (keeps three people from breaking each other's work)

```
AGENTS.md                  ← these rules
src/
  main.tsx, App.tsx        ← shared: app shell, routes, View-as bar
  shared/                  ← SHARED FOUNDATION (agreed by all three)
    data/                  ← the ONLY code that talks to Firebase
    ui/                    ← shared design components
    viewAs/                ← "View as" role + "Your name" context
  tabs/
    team-lead/             ← owner + Lauren
    trainer/               ← David (+ Lauren)
    agent/                 ← owner + Lauren (later stage)
    admin/                 ← owner
scripts/seed.ts            ← mock data generator
firebase.json, firestore.rules, .firebaserc
old-prototype/             ← earlier plain-JavaScript version, kept for reference only
```

Rules:

0. `old-prototype/` is an earlier version of the app. Never edit it, import from it, or follow the rules in
   its `OLD-AGENTS.md`. You may look at it for ideas if the person asks.

1. At the start of a session, if it isn't clear which tab the person is working on, ask.
2. Only edit files inside that tab's folder.
3. Each tab exports one page component from `src/tabs/<tab>/index.tsx`. `App.tsx` imports only that.
4. A tab **never** imports Firebase or writes to the database itself. It uses the functions and hooks in
   `src/shared/data/`.
5. If a tab needs something new from `src/shared/` (a new data function, a new field, a new shared
   component), **stop**. Explain what you want to add and why, and say: "This changes the shared foundation.
   Please agree it with the team first." Only make the change after the person confirms.
6. Never rename or delete database fields or shared functions that other tabs might use.
7. Git: work on your own branch (for example `david/trainer-tab`), commit often with clear messages, and
   never push straight to `main` or force-push. Changes reach `main` through a pull request.
   Exception: while the project owner builds the shared foundation (before the others start), the owner
   commits straight to `main`.

## 4. Tech stack

- React + TypeScript + Vite
- Tailwind CSS for styling, with the design tokens in section 8
- React Router, one route per tab: `/team-lead` (default), `/trainer`, `/agent`, `/admin`
- Firebase: Cloud Firestore (database) and Firebase Hosting (shareable link)
- Firebase Local Emulator Suite for development, using the demo project id `demo-cx-backoffice`. No cloud
  account is needed for it. Switching to the real Firebase project is a config change in `src/shared/data/firebase.ts`.
- Font: Inter (weights 500 and 900)

## 5. Roles (no real logins in the POC)

A glass "View as" bar at the top of every page has:

- a role switch: **Agent / Team Lead / Trainer / Admin**
- whenever the **Agent** tab is open (in Agent view or when Admin opens it), a dropdown to pick which mock agent to view
- a "Your name" text box (remembered in the browser), used in the change history

**Tab visibility by role:**

| Role | Visible tabs |
| --- | --- |
| Agent | Agent |
| Team Lead | Team Lead, Trainer |
| Trainer | Team Lead, Trainer |
| Admin | Team Lead, Trainer, Agent, Admin |

| Action | Agent | Team Lead | Trainer | Admin |
| --- | --- | --- | --- | --- |
| See own record (everything about themselves) | Yes | Yes | Yes | Yes |
| See all agents (all TLs see all teams) | No | Yes | Yes | Yes |
| Change access states, skills, trainings, training end date | No | Yes | Yes | Yes |
| Offboard: set Left or Moved, with last day | No | Yes | Yes | Yes |
| Add new hires; edit basic details (name, email, title, team, start date, back office ID, Dixa alias, WD limits) | No | No | No | Yes |
| Manage catalogues (accesses, skills, trainings, teams) | No | No | No | Yes |

The role decides what the UI lets you do. The shared data functions should also check the role and refuse
disallowed writes.

## 6. Data model (Cloud Firestore)

### `agents/{agentId}`

| Field | Type | Notes |
| --- | --- | --- |
| `firstName`, `lastName` | string | |
| `email` | string | `firstname.lastname@comeon.com`, lowercase, accents removed |
| `title` | `"Agent" \| "Specialist" \| "Senior" \| "Ops Senior Specialist"` | |
| `teamId` | string | refers to `teams` |
| `startDate` | `YYYY-MM-DD` | |
| `trainingEndDate` | `YYYY-MM-DD` | defaults to `startDate` + 42 days (6 weeks); TLs and trainers can change it |
| `employmentStatus` | `"current" \| "left" \| "moved"` | |
| `lastDay` | `YYYY-MM-DD` or null | required when left (last day) or moved (last day in CX) |
| `backOfficeId` | string | e.g. `BO-10421` |
| `dixaAlias` | string | |
| `wdLimitPerPlayerEur` | number | withdrawal limit per player, EUR |
| `wdLimitPerDayEur` | number | total withdrawal limit per day, EUR |
| `accesses` | map: accessId → `{ state, updatedAt, updatedBy }` | `state` = `"requested" \| "active" \| "disabled"`; missing = never had it |
| `skills` | array of skillIds | |
| `trainings` | map: trainingId → `{ status, completedOn, dueDate }` | `status` = `"pending" \| "completed"` |
| `createdAt`, `updatedAt` | timestamp | |

**Never store usernames or passwords**, not even mock ones. The app only shows whether someone has an access.

### Catalogues (managed in the Admin tab)

- `accesses/{id}`: `name`, `section` (`"payments" | "game_providers" | "other"`), `url`, `order`, `archived`
- `skills/{id}`: `name`, `group` (`"core" | "markets" | "specialist"`), `order`, `archived`
- `trainings/{id}`: `name`, `recurrence` (`"once" | "yearly"`), `order`, `archived`
- `teams/{id}`: `name`, `teamLeadName`, `archived`

Archived items are hidden from pickers but stay on existing records. New catalogue items appear in every tab
automatically. No tab may hard-code a list of accesses, skills, trainings or teams.

### `changeLog/{id}`

`agentId`, `agentName`, `at` (timestamp), `actorRole`, `actorName`, `field`, `from`, `to`, `summary`
(e.g. "Lauren (Trainer) set PayFlow Back Office to Active").

**Every write to an agent goes through `src/shared/data/` and adds a change-log entry.**

### Derived values (computed in `src/shared/data/derive.ts`, never stored)

- **Stage**: `left` / `moved` if `employmentStatus` says so; otherwise `hired` if today < `startDate`;
  `in_training` if today < `trainingEndDate`; otherwise `active`.
  Labels: Hired, In training, Active, Left, Moved to another team.
- **Offboarding pending**: stage is left or moved AND any access is `requested` or `active`.
- **Default list filter**: show everyone except left/moved people with no offboarding pending.
  A "Show former staff" filter shows them too.
- **Training due state**: for `yearly` trainings, next due = `completedOn` + 1 year. Show "Due soon" within
  30 days and "Overdue" after. `pending` with a past `dueDate` is "Overdue".

## 7. Mock data (`scripts/seed.ts` and an Admin "Reset mock data" button)

Dates are calculated **relative to the day the seed runs**, so stages stay realistic whenever we demo.

**Teams:** Team Aurora (TL Bessie Smith), Team Fjord (TL Langston Hughes), Team Polaris (TL Leonard
Bernstein), Team Tulip (TL Edith Windsor).

**Agents (26 queer historical trailblazers):** Alan Turing, Marsha Johnson, Sylvia Rivera, Harvey Milk,
Sally Ride, Freddie Mercury, Frida Kahlo, James Baldwin, Audre Lorde, Oscar Wilde, Virginia Woolf, Bayard
Rustin, Lili Elbe, Josephine Baker, Marlene Dietrich, Lorraine Hansberry, Gertrude Stein, Tove Jansson,
Selma Lagerlöf, Greta Garbo, Kim Friele, Willem Arondeus, Jim Egan, Christine Jorgensen, Magnus
Hirschfeld, Rock Hudson.

Mix: 3 Hired (start in 1–4 weeks), 5 In training, 14 Active, 2 Left (one still has 2 Active accesses, so
offboarding is pending), 2 Moved (one with offboarding pending). Titles: mostly Agent, about 5 Specialists,
3 Seniors, 2 Ops Senior Specialists. Spread across the 4 teams. Hired people mostly have Requested accesses;
in-training people a mix of Requested and Active. Specialists have specialist skills. Give 3–4 active
people an overdue AML Annual Refresher. Back office IDs like `BO-10421`. Dixa aliases like `alan.t`. WD
limits in sensible EUR amounts (seniors higher).

**Accesses (placeholders, `url` = `https://example.com/<slug>`):**

- Payments: PayFlow Back Office, CardGate Portal, WalletBridge Admin, BankLink Console
- Game providers: SpinForge Back Office, ReelCraft Portal, LuckyLabs Admin, TableKing Back Office
- Other: Dixa, Internal Back Office, Help Centre Editor, Shared Drive

**Skills:**

- Core: KYC, WD
- Markets (each "<Market> chats & mails"): Sweden, Norway, Global, Netherlands, Denmark, Poland, Finland, Ontario
- Specialist: Reopening, Complaints, Support Help Centre, Payments Help Centre

**Trainings:** CX Induction (once), KYC Fundamentals (once), Payments & Withdrawals (once), AML Annual
Refresher (yearly), Responsible Gambling Annual (yearly), GDPR & Data Protection Annual (yearly).

## 8. Design system (follow exactly)

**Colours**

| Token | Value | Use |
| --- | --- | --- |
| `bg` | `#F9FAFB` (soft off-white) | page background |
| `surface` | `#FFFFFF` | cards and sections |
| `ink` | `#2D312D` (brand black) | all text |
| `neon` | `#34EF72` | active states, icons, glows |
| `mint` | `#CCF7CC` | subtle background washes |
| `action` | `linear-gradient(28deg, #67D3F2, #33F072)` | primary buttons and key actions |

- Never put text in neon green or on the gradient in white: contrast is too low. Text on neon, mint or the
  gradient is brand black.
- Warnings ("Overdue", "Offboarding pending") need colours outside the palette. Use a soft amber
  (`#FDE7C2` background, `#8A5A00` text) and a soft red (`#FDD9D7` background, `#9B1C1C` text). These are
  placeholders until brand confirms.

**Typography (Inter)**

- Headlines: weight 900, uppercase, `tracking-tighter`
- Body: weight 500, generous line-height

**Visual style**

- **No borders.** Show structure with background changes (`bg` vs `surface`, `mint` washes) and depth.
- Card shadow: `0 10px 30px -10px rgba(45, 49, 45, 0.1)`
- Active elements: a subtle neon-green outer glow
- Radius: 24px for small components; 40px or fully rounded for large cards and sections
- Navigation and the View-as bar: glass, i.e. semi-transparent white with `backdrop-blur-md`
- Tables: no lines. Use alternating `bg`/`surface` rows and spacing.
- Access state pills: Requested = mint, Active = neon with glow, Disabled = grey, none = empty
- Every access name is a link that opens its back office `url` in a new tab
- Dates show as `8 Dec 2026`; money as `€1,000`
- Desktop first, but must not break on a laptop screen

## 9. Database rules and safety

- The POC has no logins, so `firestore.rules` allows reads and writes to this app's collections only.
  Anyone with the link can see and edit, so **never enter real personal data**.
- Don't add analytics, tracking or outside services without asking.
