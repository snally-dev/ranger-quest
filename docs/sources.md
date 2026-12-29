# Field guide source notes

The original ignored `research/` package supplied leads, draft material and artwork briefs. It was not used as an application dependency. Its JSON had a trailing comma and conflicting logistics. The guide was checked against official NPS pages and booklets; family-facing stories are original prose.

## Current evidence model

- `src/data/guide.json` keeps each park, adventure, official program and collectible as separate records joined by permanent IDs.
- Each adventure has an NPS `historySource` and five fact records. Each fact contains its own NPS URL and `checked` date. Program records have a source and date; optional `more` is a second official source. Confirmed physical collectible definitions require evidence that the item itself is awarded.
- Unknown or conflicting availability remains explicit. An NPS-managed site is not program evidence. A program booklet or illustration alone is not physical-award evidence. Passport cancellations, Junior Ranger program stamps, badges, patches, certificates and original Ranger Quest achievements are separate types.
- Four national/thematic programs are stored in `supplementalPrograms`, outside the destination collection: Junior Paleontologist, Junior Cave Scientist, Night Explorer and a pending Chesapeake Bay Junior Ranger lead. Their completion does not create destination visits.
- Park, map, directions, program, story and fact source URLs remain accessible from the guide. The substantial destination-by-destination review, current counts, changes, candidate log, stamp audit, program uncertainties and routing limitation are in [research-audit.md](research-audit.md).

## Decisions retained in the guide

- The [Captain John Smith Chesapeake NHT](https://www.nps.gov/cajo/learn/kidsyouth/junior-ranger.htm) program uses a trailwide book and a separate Susquehanna River / Zimmerman Center book. It is not the pending, separate Chesapeake Bay thematic program.
- The Appalachian Trail adventure is a distinct program from Harpers Ferry NHP. The [NPS A.T. guide](https://www.nps.gov/appa/learn/kidsyouth/beajuniorranger.htm) is supported by the [authorized Appalachian Trail Conservancy visitor center](https://appalachiantrail.org/experience/visit-us/harpers-ferry-visitor-center/), which documents its A.T. Junior Ranger badge and passport stamps.
- Gettysburg awards a patch and certificate after at least three of seven activities ([NPS program](https://www.nps.gov/gett/learn/kidsyouth/beajuniorranger.htm)). Monocacy requires five activities and describes returning a signed/stamped certificate and badge ([NPS program](https://www.nps.gov/mono/learn/kidsyouth/beajuniorranger.htm)).
- Oxon Cove's two age-level booklets share the documented badge, certificate and patch awards ([NPS](https://www.nps.gov/oxhi/learn/kidsyouth/beajuniorranger.htm)). Glen Echo's Civil Rights and Lil' Junior Ranger activities remain separate ([NPS](https://www.nps.gov/glec/learn/kidsyouth/beajuniorranger.htm)).
- Shenandoah's physical booklet and virtual program are separate. Rock Creek's two current NPS pages conflict on age bands and mail availability, and the Nature Center is closed for remediation; details say to verify current pickup before a program-dependent trip.
- Eisenhower is now a distinct adventure. Its official youth page confirms the 6–12 booklet and pickup/request instructions but does not describe the award handoff. Its potential physical award stays unknown. The physical passport cancellation is supported separately by [NPS visiting tips](https://www.nps.gov/articles/000/top-ten-tips-for-visiting-eisenhower-nhs.htm).
- NPS advertises ten GWMP Junior Ranger booklets but links only five in the current page. Only independently named, evidenced programs are represented; the other five identities remain unresolved. A Parkway stamp listing is not evidence for a separate Junior Ranger program.
- National Capital Parks–East has no unified Junior Ranger program; use its [site-by-site directory](https://www.nps.gov/thingstodo/nace-junior-ranger.htm). Sites without their own official program are not catalog adventures.
- Non-NPS records and Belmont-Paul's Junior Suffragist award were removed rather than archived because this is pre-release and the user requested removal. Fredericksburg and Spotsylvania was also removed from the default catalog pending four separate battlefield entrance route checks.

## Route and event scope

No exact driving minutes are encoded. Reliable route-duration results from a public Walkersville origin to each program entrance were unavailable through the research tools used, and direct Google Maps direction pages could not be opened. This limitation is explicit in the audit document. No exact 120-minute completeness claim should be made until the routes are verified.

The former event entries are not part of the current app because the family prefers an open-ended passport without a Park Happenings section. Exact 2027 dates and registration windows were not verified as announced. Prior-year recurring event patterns were not promoted as confirmed future events.
