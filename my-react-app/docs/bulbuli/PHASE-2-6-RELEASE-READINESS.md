# Bulbuli — Phase 2.6 Release Readiness

**Recommendation: NO-GO for a preview deployment of the integrated cleanup release.** The Phase 2 catalog cleanup is independently releasable only after World Explorer is isolated from its unresolved learning XP path while keeping exploration usable. No product code, XP policy, schema, or historical progress was changed in this audit. No commit, push, merge, or deployment was performed.

## Release boundary and required isolation

The active registry route is `world-explorer-live/index.jsx`. It currently constructs a live learning adapter with `APPROVED_PRODUCT_POLICY`, although `xpRules.js` still marks U1–U7 pending, the Phase 2A design keeps D4 as a hard precondition, the release assertion remains a TODO, and `reviewers.js` has no reviewers. The separately resolved values and a source comment do not establish release authorization.

The reviewer gate currently makes `expeditionPlayable(content)` false for all environments. In browser QA every biome card was “Coming soon”; this disables exploration/rendering along with learning. Thus merely keeping that gate does not isolate XP while retaining World Explorer exploration. Existing legacy XP systems used by Shape Explorer, Sky Explorer, and Adventure Run are separate and were not modified; the app shell, catalog, navigation, and retained game entry points still loaded in the local browser.

Smallest fail-closed proposal (not implemented): launch a dedicated Explore-only World Explorer entry from the registry that reuses `ExpeditionCanvas`, player/camera/controls, terrain, and the three biome maps. That entry must not import or instantiate the live learning adapter, `APPROVED_PRODUCT_POLICY`, learning session/report actions, or XP write APIs. Keep all learning stations, report submission, and World Explorer learning awards unavailable until both U1–U7 have an explicit release decision and content approvals exist. Add route-level tests asserting the Explore-only registry path has no learning/XP adapter or write calls; all three biome choices enter the shared renderer; no station/report action is exposed; and the existing retained-game XP contracts remain unchanged. Keep existing legacy record readers intact.

This separates the library cleanup from the World Explorer learning policy only after that no-XP exploration shell exists. It does not authorize U1–U7 or any policy values.

## Preview server diagnosis

- Initial inspection of port 4178 found no listener; `localhost` and `127.0.0.1` refused connections. No unrelated process was terminated.
- A preview launched from the ordinary workspace shell printed `http://127.0.0.1:4178/`, but requests from that shell could not reach it. Its exact project-owned Vite process was stopped with Ctrl+C.
- A fresh preview was then started from the host context on port 4178. The Vite command used the repository's installed `vite/bin/vite.js`, `preview --host 127.0.0.1 --port 4178 --strictPort`. In that context, both `http://127.0.0.1:4178/` and `http://localhost:4178/` returned HTTP 200. A fresh in-app browser opened the verified URL `http://127.0.0.1:4178/` and rendered the app title and catalog.
- Conclusion: the failure was a network/sandbox boundary between the ordinary shell-launched process and the browser/host, not a stale port or app startup failure. The host-context preview was reachable from the browser. A final shell-context probe after browser work was blocked by local socket permissions; it does not supersede the successful host-context HTTP checks.

## Browser regression results

Browser UI testing used the supported in-app browser at the explicit verified preview URL. These were automated browser interactions with visible DOM/accessibility state and screenshots, not manual testing on physical devices. Screenshots were captured inline during the browser run; they were not saved as repository image artifacts.

| Surface/check | Result |
| --- | --- |
| Homepage and catalog, 1440×900 | Rendered. Desktop screenshot captured. No horizontal overflow at the 1440 CSS viewport. Catalog showed eight Play & Learn activities and the active catalog cards. |
| Homepage, 768×1024 | Rendered. Screenshot captured. Document width 753 CSS px; no horizontal overflow. |
| Homepage, 390×844 | Rendered. Screenshot captured. Document width 383 CSS px; no horizontal overflow. The screenshot appeared scaled/narrow in the browser capture, so visual fidelity at this exact viewport needs a follow-up capture. |
| Homepage, 360×740 | Rendered. Screenshot captured. Document width 353 CSS px; no document-width overflow. |
| Shape Explorer | Explore, Sort, Challenge rendered. Eight SVG elements were present. Rotation and symmetry controls were responsive; symmetry reveal displayed its explanatory line. Wrong Triangle→Curved sort answer showed “Try another shape” and score remained 0. A wrong Circle challenge answer showed retry feedback. Bangla UI, question, labels, and feedback rendered. Drag gesture, correct-answer completion, XP award, persistence, seeded historical `shape-hunt` compatibility, and physical touch were not verified in this browser pass. Automated compatibility assertions from Phase 2.5 remain the evidence for historical Shape Hunt behavior. |
| Sky Explorer | Stable `/games/sky-science-explorer` route rendered Discovery Labs. Bangla lab selection and the Cloud/Rain Lab controls were visible and the lab opened. No lab was completed to avoid an XP award. Other labs, achievement persistence, and seeded progress were not exercised in this pass. |
| Adventure Run | Catalog mode picker displayed Multiplication Hop and Letter Hop; retired Number Dash and Pattern Run remained disabled/coming soon. Multiplication route opened with count selection, keyboard/touch instructions, play, practice, pause, and on-screen left/right controls. Letter route opened with vowel practice. The automated run advanced to the normal end/replay state before it could be closed; replay/menu controls appeared. No release behavior was changed. Detailed score/XP persistence and physical touch checks were not verified. |
| World Explorer | Route loaded but all six biome cards, including Sundarbans, Amazon, and Sahara, displayed “Coming soon”. Screenshot captured. The three environments could not be entered. Movement/camera, procedural wildlife, learning stations, session completion, asset requests, biome-switch leaks, FPS, draw calls, and triangle counts were therefore not measured. |
| Console and assets | No console errors were observed on the visited pages. The browser log contained only the Three.js `THREE.Clock` deprecation warning. No missing-GLB request could be tested because no World Explorer scene was entered. |
| Navigation/restart | Direct route navigation worked for Shape Explorer, Sky Explorer, World Explorer, Multiplication Hop, and Letter Hop. Adventure Run replay/menu state was present after the run. Comprehensive retained-game route and restart coverage was not performed. |

The screenshots were browser captures in the session (desktop and tablet homepage, mobile homepage sizes, and mobile World Explorer blocked state). They are not committed or embedded as standalone files.

## XP and progress compatibility

- No XP policy value, adapter, Supabase migration, database schema, or historical record was edited. Browser checks intentionally avoided successful Shape/Sky learning completion; the guest browser showed a local 1,411 XP profile. The Adventure Run test reached an end/replay screen, but cloud persistence was not inspected.
- Shape Explorer retained its `shape-hunt` compatibility ID as documented in Phase 2.5. Existing automated source-contract assertions check old Shape Hunt progress is displayed as a best-score record without marking the new activity started/completed or awarding a new challenge reward. That is not a seeded browser/device test.
- Sky Explorer remains on `sky-science-explorer`; no XP/achievement record migration was performed. Existing Discovery Labs and legacy XP tests remain the automated evidence.
- World Explorer’s live route remains wired to the resolved `APPROVED_PRODUCT_POLICY` object while U1–U7 are unresolved in the policy/design/release assertion sources. The current reviewer gate prevents learning content from being playable, but it also makes all biome exploration unavailable. This must be isolated before an integrated preview can go ahead.
- Local browser testing does not establish Supabase account/cloud-sync behavior.

## Remaining release blockers and next steps

1. Implement and test the Explore-only, no-XP World Explorer entry described above, without changing the learning policy or stored progress.
2. Keep U1–U7 learning awards disabled until an explicit release decision resolves the contradictory policy sources. This is a separate policy decision and must not be inferred from the `APPROVED_PRODUCT_POLICY` comment.
3. Obtain required content/reviewer approvals before enabling World Explorer learning activities.
4. Re-run browser QA after isolation: enter each of the three biomes; test player/camera/controls, learning/session behavior where approved, network assets, console errors, and repeated biome switching. Measure FPS/draw calls/triangles if available.
5. Repeat mobile visual capture at 390×844 (the capture was anomalously narrow), and test drag/touch using a supported emulated touch device or physical device before making device-level claims.
6. Run the project test, lint, and production-build suites on the final isolated candidate. Phase 2.5 evidence remains: 683 passed, 0 failed, 1 TODO; lint and build passed. This Phase 2.6 audit did not modify application code, so it did not rerun those suites.

No production policy, migrations, historical progress, or shared dependencies were changed. **Preview deployment recommendation: NO-GO until the World Explorer exploration/XP boundary is isolated and tested.**
