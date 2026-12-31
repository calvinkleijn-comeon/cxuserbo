# AGENTS.md — CX User Back Office (`cxuserbo`)

This document defines the project structure, developer ownership boundaries, and shared data rules for the **CX User Back Office** Onboarding & Offboarding POC.

## 1. Tech Stack & Running Locally

- **Architecture**: Zero-build browser-native ES Modules (`HTML5` + `CSS3` + `Vanilla JS`).
- **Why zero-build**: Runs without Node.js, bundlers, or package installation while keeping strict module boundaries between developers.
- **Run locally**:
  Because browsers block ES module imports (`<script type="module">`) over `file://`, serve the root directory over HTTP:
  ```powershell
  .\start-server.ps1
  ```
  Then open `http://localhost:4173/` in your browser.

---

## 2. Folder Structure & File Ownership

Two developers (or agents) can work concurrently on **Team Leader** and **Trainer** features without merge conflicts by respecting these boundaries:

```text
cxuserbo/
├── AGENTS.md                        # Architecture & shared rules (coordinate changes)
├── README.md                        # Project overview & quick start
├── index.html                       # App shell & top-level tab navigation
├── styles.css                       # Shared design tokens & base backoffice styles
├── start-server.ps1                 # Zero-dependency local HTTP server
└── src/
    ├── main.js                      # Shell bootstrap, KPI bar, tab switching
    ├── data/
    │   ├── seedEmployees.js         # Initial POC employee dataset
    │   └── employeeStore.js         # Single shared source of truth (pub/sub + localStorage)
    └── components/
        ├── TeamLeaderTab.js         # [Dev A] Team Leader tab component ONLY
        ├── TrainerTab.js            # [Dev B] Trainer tab component ONLY
        └── shared/
            └── uiHelpers.js         # Pure shared formatting/progress/escape helpers
```

### Ownership Boundaries
- **Developer A** owns `src/components/TeamLeaderTab.js`.
- **Developer B** owns `src/components/TrainerTab.js`.
- **Forbidden**: `TeamLeaderTab.js` and `TrainerTab.js` must **never** import each other or mutate DOM outside their mounted container.
- **Shared files** (`src/data/*`, `src/components/shared/uiHelpers.js`, `index.html`, `styles.css`, `src/main.js`): Only modify when adding cross-cutting data fields or shell-level UI, and coordinate changes to the data schema.

---

## 3. Shared Data Rules (Single Source of Truth)

Both tabs **must** read from and write to the exact same store instance exported by `src/data/employeeStore.js`.

### Canonical Employee Schema
```js
{
  id: string,                        // Unique stable ID (e.g., "emp-101")
  name: string,                      // Full display name
  role: string,                      // Job title (e.g., "CX Specialist")
  team: string,                      // Squad / market (e.g., "Nordics Support")
  workflowType: "onboarding" | "offboarding",
  targetDate: string,                // ISO YYYY-MM-DD (start date or last working day)
  teamLeader: string,                // Assigned Team Leader name
  trainer: string,                   // Assigned Trainer name
  access: {
    zendesk: boolean,
    slack: boolean,
    jira: boolean,
    backofficeAdmin: boolean,
    vpn: boolean,
    lms: boolean
  },
  checklist: [
    {
      id: string,
      title: string,
      phase: "onboarding" | "offboarding",
      owner: "team_leader" | "trainer",
      completed: boolean,
      completedAt: string | null     // ISO timestamp or null
    }
  ]
}
```

### Mandatory Store Rules
1. **No Local State Duplication**: Tab components must never cache their own copy of `employees`, `access`, or `checklist` state. Always read fresh snapshots via `employeeStore.getEmployees()` or `employeeStore.getEmployeeById(id)`.
2. **All Mutations Go Through the Store**: Never mutate objects returned by the store directly. Always call store actions:
   - `toggleChecklistItem(employeeId, itemId)`
   - `toggleAccess(employeeId, accessKey)`
   - `setWorkflowType(employeeId, workflowType)`
   - `setSelectedEmployeeId(employeeId)`
   - `resetData()`
3. **Reactive Sync**: Every mutation notifies all subscribers via `employeeStore.subscribe(listener)` and persists to `localStorage` under key `cxuserbo.poc.employees.v1`.
4. **Defensive Rendering**: Always escape dynamic strings with `escapeHtml()` from `src/components/shared/uiHelpers.js` before injecting into `innerHTML`.
5. **Component Lifecycle Contract**: Each tab must export `mount<Name>Tab(container)` returning `{ update(), destroy() }`, attaching delegated event listeners only to its own root element and removing/cleaning up on `destroy()`.
6. **CSS Scoping**: Put tab-specific class prefixes if adding custom markup (`.tl-*` for Team Leader, `.tr-*` for Trainer) or reuse shared `.bo-*` primitives in `styles.css`.
