# Ranger Quest

**Our Junior Ranger Adventures**  
_Every badge has a story._

An independent family adventure journal. Not affiliated with the National Park Service.

This installable passport has 12 flagship adventures and 22 bonuses across Maryland, Virginia, West Virginia, Pennsylvania and Washington, DC. Go in any order. Take breaks. Return as often as you like. The goals are **at least 12 adventures and 12 new official badges or patches**. There is no monthly target, date field, annual reset or maximum. A printable family certificate opens when both goals are met. Further entries and awards keep counting. Each destination includes a source-linked field guide: a researched story, five facts, a hidden detail, things to discover, flexible missions, a ride-home question and a little-explorer activity.

## Start locally

Use Vite+ with Node 26 and pnpm 12. The workspace catalog pins the matching Vite+ core.

```sh
vp install --frozen-lockfile
vp run dev
```

Open [Ranger Quest locally](http://localhost:5173/ranger-quest/) or follow the printed URL. Development runs without an offline worker. Test the production build separately.

```sh
vp check
vp run lint
vp run typecheck
vp test run
vp run build
vp run preview
```

Open [the production preview](http://localhost:4173/ranger-quest/). With this preview running on port 4173, run `vp run verify` in another terminal. Set `CHROME_PATH` if Chrome is elsewhere than `/usr/bin/google-chrome`. Playwright uses a fresh local browser, switches offline, checks the cache against the build, exercises journal entries, award recording and JSON restore, and captures screens under ignored `temp/qa/`. Use `BROWSER=webkit vp run verify` for the WebKit pass after installing the matching browser with `node node_modules/playwright-core/cli.js install webkit` and its host dependencies. The suite includes iPad Pro portrait, landscape and narrow multitasking windows. These are viewport checks. Verify installation on a physical device too.

## Using the passport

- Start exploring right away. All adventures are visible by default. Filters last only while you browse. No profile, home address, location access or mileage setup is needed.
- Search by park, place or award. Returning from a park preserves your filters and position. Bookmark adventures for later. Every destination includes a brief history lesson and an NPS Junior Ranger program. Tap **Record visit** and save. Include family and friends if you like. Miles, duration, weather, feelings, stories, missions, ratings and award confirmations are optional. Tap a feeling again to clear it. Mixed feelings are welcome.
- Use **Edit entry** to finish a story or confirm a badge that arrived later. Saving another visit creates another story. Removing the last confirmation of an award removes it from progress.
- **Collection → Earlier awards** records what a ranger had before the quest. The same award can be linked to several visits without inflating the total. Certificates and cancellation stamps have their own counts. Destination medallions are family illustrations. A color medallion indicates a recorded collectible at that park. The individual items below it show exactly what was received.
- The eight original achievement patches are separate from official awards. View the printable family certificate under Achievements after meeting both goals. Add a favorite moment before printing and write the recipient’s name by hand. Printing the journal omits private notes.

## Local data and recovery

React and TypeScript render hash routes. The records provider validates and writes one versioned JSON envelope to `snally.ranger-quest.passport.v3` in localStorage. This keeps visits, awards, bookmarks and certificate memories together. Earlier v3 nicknames and distances survive backup and restore but are no longer displayed or used. The guide lives in a separate compiled file. Stable IDs survive reordering. New content does not require a personal schema version change.

Save explicitly before closing. Clearing site data, private browsing, uninstalling, storage pressure or a change of origin can make records unavailable. Browser storage is not encrypted by this app. Anyone using this browser can read the journal, including its private notes. No accounts, tracking, analytics, photo uploads or cloud sync are involved.

In **Settings → Export JSON**, save the file in a private folder outside the repository. Export before updates and after special trips. Export reads the latest saved passport from this browser, including changes from other windows. Unsaved drafts are excluded. If another window saved changes, reopen the older window before editing. The backup contains the entire family passport in plain text. Choose a file under **Restore a backup**, review the counts and confirm **Replace passport**. Restore replaces the entire journal. It does not merge. Invalid backups are rejected. Unreadable existing data blocks ordinary saves and can be downloaded for recovery. If another tab changed storage, copy any unsaved notes before reopening. Use backups to move between browsers, ports, devices or separate Safari and Home Screen storage.

## Maintaining the guide

Follow the [step-by-step procedure in AGENTS.md](AGENTS.md#how-to-add-one-adventure). The app reads `src/data/guide.json` through the Zod schema in `src/data/catalog.ts`. It contains separate arrays for parks, adventures, official NPS programs, supplemental national/thematic programs and collectibles. The guide and personal backup use separate versioning. Keep stable identifiers and add tested migrations for future breaking changes. Reliable entrance-to-entrance drive-time verification is still needed before the catalog can be called an exhaustive strict two-hour radius; see the [research audit](docs/research-audit.md).

**Worked example.** Search the guide for `adv-catoctin`. The park record `cato` holds the location and official map, directions and guide links. The adventure points at it, adds the story and named missions, and uses `cato` as the art stem. Its `prog-catoctin-jr` and `prog-angler` programs reference that adventure. The collectible records reference their own program. This lets a ranger receive two distinct badges during one exploration. To add a park, follow this pattern with fresh IDs. For a second program at an existing destination, add only its program and any distinct award records. Use the [artwork recipe](docs/artwork.md) and `node scripts/park-art.mjs NEW-ID temp/scene.png` to create the poster and badge pair.

Keep the checked dates and sources current as park information changes. Official program links substantiate program status; physical award types need their own evidence. Park links support public location, visitor information and story background. Missions are original prompts. Include an NPS history link in `historySource`, five independently sourced NPS facts, and a confirmed NPS Junior Ranger source for every destination adventure. Keep unknown awards explicitly unknown. See the [research audit](docs/research-audit.md) and [source notes](docs/sources.md).

There is no new-year task. Continue the same passport as the catalog grows. Change minimums through `goals` in `src/data/catalog.ts` if desired. The current rules determine certificate eligibility, so save a printed copy before changing them. Achievement names, art stems and rules live in `src/lib/progress.ts`.

Example request for a future update

> Add the park at this official URL as a bonus adventure. Follow AGENTS.md. Check program and award availability, write a child-friendly story and two optional missions, add original artwork, and preserve existing records. List outstanding questions and run the checks. Keep the passport undated.

## Install, deploy and update

Build with `vp run build`. Publish only `dist/` as one release at **/ranger-quest/** on an HTTPS host with a directory index. Serve the manifest as `application/manifest+json` and let `index.html` and `sw.js` revalidate. The optional GitHub Pages workflow runs on manual dispatch from main for a project site at this path. There is no push deployment. Review the public file list and enable Pages only when ready to publish.

### GitHub Pages launch

The intended address is [snally.com/ranger-quest/](https://snally.com/ranger-quest/). The account site already uses `snally.com`. Project sites [inherit the account domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages). Leave this repository’s custom domain blank and keep the existing DNS records. Use the same HTTPS address for every launch to keep browser data together.

1. Make sure the reviewed version is on GitHub’s `main` branch. In [Pages settings](https://github.com/snally-dev/ranger-quest/settings/pages), select **GitHub Actions** as the source.
2. Open [Deploy GitHub Pages](https://github.com/snally-dev/ranger-quest/actions/workflows/pages.yml) and run the workflow from `main`. It checks the lockfile, runs checks and tests, builds for `/ranger-quest/` and publishes only `dist/`.
3. Follow the deployment link. Verify the HTTPS address and open a park directly via `/ranger-quest/#adventure/adv-catoctin`. Check the artwork, stamp location and journal, then try the installed app offline.

### Install and update

In iPhone or iPad Safari use **Share → Add to Home Screen**. Keep **Open as Web App** enabled if offered. Launch the icon online first. Wait for **Ready offline** under **Settings → Take it offline**. Switch to Airplane Mode and reopen. Try a park and an entry, then export a backup. Linked park websites and their navigational maps require connectivity. Three local schematic illustrations are for storytelling only.

Settings checks the active release’s file list before showing **Ready offline**. If the browser removes files, reconnect and open Settings. The worker tries to replace missing files and checks their contents against the release hashes. Use **Check again** to retry. Repairing the guide cannot recover erased journal records.

The build hashes the complete static release. A new worker waits for older windows to close. Save edits, back up and open online. When Settings shows **Update ready**, close all Ranger Quest windows and reopen to adopt the release. Avoid uninstalling or clearing website data. Keep the same origin and path for updates.

## Credits

Adapted from Six Hikes of Christmas under the same [MIT license](LICENSE), including the hash router, navigation shell, editor controls, map lightbox, three map illustrations, certificate and backup patterns, offline build plugin and service worker. Ranger Quest uses separate identifiers, credentials-free local storage, cache prefix, scope and manifest. The field guide, illustrations, multi-visit journal and single-ranger progress model are specific to Ranger Quest. Fraunces and Nunito Sans are served locally through Fontsource under their bundled OFL licenses. Lucide supplies the interface icons.
