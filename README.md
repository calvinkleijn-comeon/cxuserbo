# CX Agent Back Office (POC)

A proof-of-concept web app for tracking CX staff details, system accesses, skills, and trainings using **mock data only**.

## How to run this project

*(On Windows PowerShell, use `npm.cmd` instead of `npm` if `.ps1` scripts are blocked.)*

### 1. One-time setup

Make sure you have:
- **Node.js LTS**
- **Java 21 LTS** (needed for the local Firebase database emulator — we pin `firebase-tools` to `15.x` in `package.json` because `16.x` requires Java 25+)

Then install the project packages inside this folder:

```bash
npm.cmd install
```

### 2. Start the database and the app together

Run this single command to start both the local Firestore database emulator and the web app:

```bash
npm.cmd run dev:all
```

Once it finishes starting:
- **App:** http://localhost:5173/
- **Emulator UI (inspect/edit the database directly):** http://localhost:4000/

Your local database data is saved automatically in `.emulator-data/` when you stop the emulator (`Ctrl + C`) and comes back the next time you run `npm.cmd run dev:all`.

### 3. Load (or reset) the mock data

While `npm.cmd run dev:all` is running, open a **second** terminal in this folder and run:

```bash
npm.cmd run seed
```

This resets the local emulator with the 4 mock teams, 26 mock agents, accesses, skills, and trainings (with dates relative to today).

### Other useful commands

- `npm.cmd test` — runs the quick tests for stage, filter, and training-due calculations.
- `npm.cmd run build` — checks TypeScript and builds the app to make sure there are no errors.
