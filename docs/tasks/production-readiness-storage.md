# Preserve rehearsal work and scenario backups

## Intent

Protect participants' work in I01 and in the browser's shared scenario. Make a backup downloadable and restorable when a scenario exceeds the former 2 MB limit.

## Acceptance criteria

- Saving either I01 review preserves the other review's in-progress answers. Both saved reviews, the conversation and the decision survive reload and import.
- Tabs that start from the same stored scenario cannot silently overwrite one another's newer save. The losing tab retains its changes in memory, explains the conflict and can export before reload. Reset and import obey the same write guard.
- A version-1 JSON backup above 2 MB round-trips through Settings, including when browser storage denies writes. File size and schema validation continue to protect import; the application rejects a change that would produce a scenario above its own file limit.
- The offline production-readiness report records a fresh audit and retains the previous completed assessment.

## Verification

- 31 unit tests, formatting, lint, types, the static build, the design system and baseline packet checks passed.
- All four new browser checks passed in local Chrome 158. The I01 and large-backup tests restored actual downloaded JSON files in fresh sessions. The concurrency test submitted both edits together and verified that reset and import in the other tab could not replace the first save.
- The full local Chrome run passed 36 of 38. Both PDF cases stopped at assertions that treated Chrome's internal PDF viewer resources as external requests. The configured Playwright Chromium was unavailable. The repository wrapper stopped at the missing npm command, so the component checks ran directly.
