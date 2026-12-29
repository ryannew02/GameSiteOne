# Extension Points (Zero Cross-Project Bleeding)

| Goal | Command / File(s) to Touch | Other Projects Touched |
|---|---|---|
| **New web app (e.g. RV rental site)** | `npm run new:project <slug> apps` → edit inside `src/projects/<slug>/` | **0** |
| **New game in Games section** | `npm run new:project <slug> games` → edit inside `src/projects/<slug>/` | **0** |
| **New forum / community page** | `npm run new:project <slug> community` → edit inside `src/projects/<slug>/` | **0** |
| **Multi-page routing inside any project** | Read `{ subpath, navigate }` props passed to your project's root component | **0** |
| **New feature plugin in Tower Builder** | `npm run new:feature <slug>` → edit `src/projects/tower-builder/features/<slug>/` | **0** |
| **New theme in Tower Builder** | Edit `src/projects/tower-builder/game/themes.ts` | **0** |
| **New mode in Tower Builder** | Edit `src/projects/tower-builder/game/modes.ts` | **0** |

## Project Sub-Routing Example (RV Rentals, Forum, etc.)
Every project root component receives `{ subpath, navigate }: PlatformProjectProps`:
- URL `#/apps/rv-rentals` → `subpath === ""`
- URL `#/apps/rv-rentals/listings/42` → `subpath === "/listings/42"`
- Call `navigate('/apps/rv-rentals/listings/42')` to switch sub-pages cleanly.
