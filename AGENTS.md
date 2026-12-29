# Ranger Quest development guide

This is a local-first passport for one ranger with no setup. Keep the experience undated and open-ended. The two goals in `src/data/catalog.ts` are minimums. Never use either number as a catalog size, array limit, deadline or reset condition. Adding content is a code change. There is no adventure-authoring form.

## How to add one adventure

1. Read `src/data/catalog.ts` and use the Catoctin entries in `src/data/guide.json` as a connected example. Search for `adv-catoctin`, `cato`, `prog-catoctin-jr` and `catoctin-jr-badge`. Edit the JSON directly. The arrays can grow independently and can be reordered.
2. Review the official park guide, map, directions, history and NPS Junior Ranger pages. A report in ignored `research/` provides leads. Verify each claim on the actual site. Record the day you checked in ISO format in `checked`. Keep maintenance dates out of family-facing copy. A candidate belongs in the default destination collection only after both its official NPS Junior Ranger program and its route from the public Walkersville town-center origin to a real visitor/program entrance are supported. Never infer drive minutes from straight-line distance or mileage. If a reliable route is unavailable, document the candidate and route gap in `docs/research-audit.md` and leave exact drive time unstated.
3. In `parks`, reuse the park ID or add a unique lower-case slug with `name`, public `location`, HTTPS `guide`, `map`, `directions` and `checked`. Never include a family address or travel origin.
4. In `adventures`, add a permanent `adv-...` ID. Reference the park in `park`. Give it an inviting `title`, a unique `art` stem, `kind` of `Flagship` or `Bonus`, and `tags` from the schema. Write a destination-specific 100–160-word child-friendly history lesson in `story` with an official NPS `historySource` URL checked on the park’s review date. Add five to eight independently sourced `facts` with `text`, NPS `source` and `checked`; one observable `hiddenDetail`; three to five concrete `discover` prompts; a thoughtful `rideQuestion`; and a simple optional `littleExplorer` activity. Keep flexible `explore` ideas and a `missions` object keyed by permanent slugs. Missions are family-created and never replace official requirements. Use different keys for new tasks. Omit both sketch fields unless a separately sourced diagram and fallback exist. Sketches must say they are schematic.
5. Add one or more `programs` referencing that adventure via `adventure`. Supply a unique `id`, `name`, `details`, `availability`, official HTTPS `source` and `checked`. Use `unknown`, `pending` or `unavailable` when you cannot substantiate `confirmed`. Use optional `more` for a second official link such as an activity booklet, verified on the same day. Every adventure must have at least one confirmed NPS Junior Ranger program sourced directly to nps.gov. Distinguish destination, national/thematic, seasonal, partner-administered and other educational awards. Keep non-NPS programs out of default destinations and out of NPS badge goals. Keep unverified leads in private research and document public research outcomes in `docs/research-audit.md`.
6. In `collectibles` use a permanent ID per distinct award. Supply the matching `adventure`, `program`, `status`, short `name` and `type`. Use `badge`, `patch`, `certificate` or `stamp`. Use `choice` for one badge-or-patch award. Two age versions of the same award share one collectible. Passport cancellation stamps, Junior Ranger book stamps, Junior Ranger badges/patches, certificates and original family achievements remain distinct. A stamp with unknown availability may omit the program. A confirmed stamp needs an official source, check date and a short offline pickup note in `details`. Include the desk or building and any access limits the source confirms. Never auto-confirm ownership. Preserve old records when programs close.
7. Keep the guide open-ended. Leave out schedules, events and recommendations about which adventure to visit next. Check the story, five facts, booklet, award type and official links in the finished guide. A confirmed booklet is not proof of a physical award. A photo or decorative booklet image alone is not proof of a physical award. Keep national/thematic NPS programs in `supplementalPrograms` unless they name a real destination; their completion must not create a fictional park visit.
8. Create original, landscape, text-free art with a strong center subject. See `docs/artwork.md`. Put the input in ignored `temp/` and run `node scripts/park-art.mjs ART-ID temp/scene.png` with the same stem as `art`. Inspect all three WebPs in `public/art/` and `public/badges/`. Use `--replace` only when deliberately updating existing assets. Avoid official emblems, private photographs and unsourced third-party art.
9. Run `vp check`, `vp run lint`, `vp run typecheck`, `vp test run` and `vp run build`. Serve with `vp run preview` and run `vp run verify` in another terminal. Inspect `#adventure/adv-...` and its links, artwork, filters, book and journal. In an isolated browser create a journal entry and export it before a catalog change. After rebuilding, close old tabs, reopen, check the entry and restore that copy. Use synthetic records only. Check both phone and tablet orientations offline. Prioritize iPad Pro in WebKit with `BROWSER=webkit vp run verify` after the Chrome check.

## Preserve family records

- Never renumber, recycle or delete existing IDs. Keep old definitions, including mission IDs, even when no longer offered. Maintain the namespace in `src/lib/storage.ts`. For incompatible data changes add a tested migration to `parseBackup` or `parseGuide` before validation. Read without writing. Reject unknown versions. Test older exports.
- Keep filters temporary and show all adventures by default. Keep Settings limited to backups and offline access. Preserve older v3 names and distances on restore without displaying them. Family and friends belong in the journal. Require explicit confirmation and deduplicate by collectible across visits. Exclude earlier awards, stamps, certificates and achievements from new official badge totals.
- Keep `research/`, local exports, real identities, locations, photos and journal contents out of Git, build inputs and screenshots. Never write to the Christmas Hikes repository. Preserve the MIT attribution.
- Do not add accounts, remote tracking or automatic publishing. Keep the dedicated scope, local assets, revisioned worker, guarded writes and manual restore confirmation. Do not force worker activation or reload an editor.
- The conventional project root is the directory containing this file. Use the root lockfile. Ignore `temp/`, which may contain an older starter scaffold.

<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Imports

Import `defineConfig` from `vite-plus` in `vite.config.ts`. Import test APIs (`describe`, `it`/`test`, `expect`, `vi`, hooks) from `vite-plus/test`, not from `vitest` or `@jest/globals`. A single `vite-plus` install provides them; `vp test` resolves its bundled Vitest 5 even if `vitest` is not in `package.json`, so run `tsc` and `vp lint` to catch leftover `vitest` imports that npm hoisting masks.

- Keep test configuration in the `test` block of `vite.config.ts` and remove `vitest.config.*` — Vitest loads `vitest.config.*` before `vite.config.ts` and ignores `test` settings in `vite.config.ts` while it exists.
- Custom matchers (`expect.extend`): declare methods directly on `interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown>` inside `declare module 'vite-plus/test'` with `import 'vite-plus/test'`. Keeping `declare module 'vitest'` requires a direct `vitest` dependency pinned to Vite+'s exact bundled version. Return `R` for synchronous matchers and `Promise<void>` for asynchronous matchers. Avoid legacy `Assertion<T>` declarations that return the received type, `unknown` or `any`. Keep generic defaults identical or `tsc` reports `TS2428`.
- Register jest-dom matchers with `import '@testing-library/jest-dom/vitest'` in a file listed in `test.setupFiles` or in each test file that uses them. The root entry targets Jest. For type checking, include the TypeScript setup file in `tsconfig.json` or add `@testing-library/jest-dom/vitest` to `compilerOptions.types`. The `types` entry loads declarations only. With jest-dom `<8` or `TS2428`/`TS2320` in `node_modules` `.d.ts` files, set `skipLibCheck: true` and verify matcher types in `.ts` files with `@ts-expect-error` probes. For global test types without a direct `vitest` dependency, use `"vite-plus/test/globals"` in `tsconfig.json` `types` instead of `"vitest/globals"`.
- Migrating from Jest? Follow `node_modules/vite-plus/docs/guide/migrate-jest.md`: `vp migrate` does not convert Jest tests or config. Move `jest.config.*` into `test` in `vite.config.ts` (merge `setupFiles` + `setupFilesAfterEnv` into `test.setupFiles`), convert `jest.*` to `vi` from `vite-plus/test`, rewrite `moduleNameMapper` aliases/extension regexes (anchor with `^.*` and absolute paths), remove `'jest'` from `tsconfig` `types`, and uninstall `jest`, `ts-jest`/`babel-jest`, `@types/jest`, and `jest-environment-*`.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->
