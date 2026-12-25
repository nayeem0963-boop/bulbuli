# Bulbuli data inventory

Based on reading the source and SQL files only. The live Supabase project, Google Analytics property, hosting account and a running browser were **not** inspected. Paths are relative to `my-react-app/`. `M/` means `supabase/migrations/`.

## 1. Account data (only if someone signs in)

| Data | Where | Evidence |
|---|---|---|
| Email, password (email sign-up/sign-in/reset) | Sent to Supabase Auth | `src/auth/AuthProvider.jsx:196-231`, `src/routes/Login.jsx:76,108` |
| Google sign-in | Supabase Auth OAuth; Google supplies profile metadata (the code reads `full_name`, `name`, `avatar_url`, `picture`, email) | `src/auth/AuthProvider.jsx:216`; `M/20261025000000_profiles_and_xp.sql:106-119` |
| Session token and user object | Browser localStorage `sb-*-auth-token` (supabase-js persisted session) | `src/supabaseClient.js:23-27,74-82` |
| Chosen avatar id and time | Auth user metadata | `src/auth/AuthProvider.jsx:186` |

## 2. Supabase tables

| Table | Personal / linked data | Who can read (per SQL files) | Evidence |
|---|---|---|---|
| `profiles` | user id, created_at, username, avatar_url, xp, level, activities_completed, per-game stats with last-played time, last_played_at, updated_at, total_score, unlocked_badges, certificate_name_display | Own row | `M/20261025…:43-56,183-208`; `M/20261024…:8`; `M/20261028…:18`; `M/20261030…:76` |
| `xp_events` | user id, game id, amount, time, Key Quest round link | Own rows | `M/20261025…:161-167`; `M/20261128…:27-29` |
| `key_quest_round_awards` | user id, mode, duration, correct characters, mistakes, stars, XP, day, time | No client access | `M/20261128…:5-23,53` |
| `favorite_games` | user id, game id, time (cap 100) | Own rows; can delete | `M/20261026000000…:21-64` |
| `game_feedback` | time, user id **or null for guests**, game id, reaction, tags, trigger, language | No client read; anyone can insert | `M/20261026000000…:68-90`; `src/feedback/submitFeedback.js:17-20` |
| `game_events` | time, user id or null, event name, game id, params (under 2 KB). Client sends category, surface, language, duration, round, xp, score, how the game was left, favorite source, feedback reaction/tags | No client read; anyone can insert | `M/20261026000000…:96-119`; `src/analytics/trackers.js:8-33`; `src/analytics/analytics.js:56` |
| `feedback` (manual SQL) | **free-text** name (default "Anonymous") and message, rating, type, **browser user agent**, time. No user id | Anyone who knows the admin password (`get_feedback`, newest 1000) | `supabase/manual/user-feedback.sql:5-59`; `src/feedback/sendFeedback.js:6,10`; `src/pages/AdminFeedbackPage.jsx:37` |
| `admin_config` (manual) | SHA-256 of the admin password (operator data) | No client access | `supabase/manual/user-feedback.sql:31-36` |
| `leaderboards` | **user id**, typed name (up to 16 chars), score, distance, time, crystals, speed, surges, difficulty, cosmetics, replay "ghost", timestamps | **Public, including signed-out visitors** | `M/20261026120000…:17-97`; `src/games/neon-velocity/services/supabaseLeaderboard.js:19-80` |
| `certificates` | user id, badge, public code, secret token, **student_name** snapshot, badge text, XP, award/issue dates, public flag, revocation | Own rows; anyone with the token gets public fields via `verify_certificate` | `M/20261030…:90-122,265-328` |
| `certificate_badges` | No personal data | Functions only | `M/20261030…:34-68` |

`game_feedback_summary` and `game_funnel_30d` are aggregate views with client access revoked (`M/20261026000000…:134-162`).

### Name and picture defaults (important)
- A new profile's `username` comes from sign-up metadata `username`, `full_name`, `name`, **else the part of the email before `@`** (`M/20261025…:106-111`; backfill `:141-149`). Google photo URL is copied to `avatar_url` (`:117-120`).
- Certificates use `username` first (`M/20261030…:220-224`), so an email prefix or Google real name can be printed. The client comment "email address is never used as a name" (`src/achievements/player.js`) does not hold for `username`.
- Certificates are issued automatically for eligible unlocked badges (`src/achievements/CertificatesProvider.jsx:101-117`), with `is_public` **true** and name display `first_name` by default (`M/20261030…:76,104`). A one-word name (such as an email prefix) is shown whole.
- Dashboard display name also falls back to the email prefix (`src/routes/Dashboard.jsx:385`); this is on the user's own screen.

### Retention and deletion
- The only retention job (13 months for `game_events`) is **commented out** (`M/20261026000000…:124-128`). No other retention is defined.
- No account-deletion control was found in the app.
- If an auth user is deleted, the foreign keys delete profiles, XP, favorites, Key Quest rounds, leaderboard rows and certificates; `game_feedback` and `game_events` keep rows with user id set to null. `feedback` rows are unlinked and remain.

## 3. Browser storage

All of this stays on the device unless noted. It is not cleared by sign-out as far as the reviewed code shows.

| Keys | Contents | Evidence |
|---|---|---|
| `bulbuli.tutorial-progress.v1.<guest or user id>` | game records, XP, saved Math Hero run | `src/hooks/useGameProgress.js:31,148,178` (signed-in XP also goes to Supabase) |
| `bulbuli.xp-queue.v1`, `bulbuli.guest-xp-claimed.v1` | pending awards with user id (sent later); claimed guest XP | `src/lib/xp.js:27-29` |
| `bulbuli.math-journey.v1.<id>`, `bulbuli.math-hero.records.v1.<id>` | stars, records | `src/catalog/mathJourney.js:8,72`; `src/games/math-hero/journey.js:98,136` |
| `bulbuli.badges.v1.<id>`, `bulbuli.celebrations.v1.<id>`, `bulbuli.avatar.v1.<id>` | badges, celebrations, avatar | `src/badges/badgeStore.js:14`; `src/badges/celebrationStore.js:8`; `src/avatars/avatarStore.js:9` |
| `bulbuli.favorites.v1.guest` | guest favorites | `src/favorites/favoritesStore.js:8` |
| `bulbuli.explorer-profile.v1` | **typed explorer name** (24 chars) and badge | `src/auth/GrownUpGateButton.jsx:5,62` |
| `neonVelocity.profile`, `neonVelocity.lb.*`, `neonVelocity.ghost.*` | **typed player name**, wallet, stats, local boards and replays | `src/games/neon-velocity/stores/useProfileStore.js:73`; `services/leaderboardService.js:31-32` |
| `neonVelocity.difficulty/bestScores/bestScore/courseMode/raceGhost/muted/musicVolume/sfxVolume/vfxQuality` | settings, scores | `src/games/neon-velocity/stores/useGameStore.js:63-104,251-259` |
| `bulbuli.html-architect.v1.<id>` | **code the child typed**, stars | `src/games/html-architect/index.jsx:53`; `src/components/html_architect/HTMLArchitectGame.jsx:243` |
| `bulbuli-roboforge-builds.<id>` | builds with typed names (30 chars) | `src/games/roboforge/savedBuilds.js:4-25` |
| `bulbuli.bibo-pixels.v1`, `bulbuli.bibo-beat.v1` | pixel art, beat | `src/arcade/RoboStudioHub.jsx:47-143` |
| `bulbuli_voxelcraft_*` (and legacy `voxelcraft:*`) | creations, progress, votes, settings; default handle "NeonBuilder" | `src/features/voxelcraft/state/storageKeys.js:6-31`; `data/mockData.js:20` |
| Preferences: themes (`bulbuli.theme`, per-game `.theme`), `bulbuli.home.mode`, `bulbuli_muted`, `bulbuli.mathHero.language`, `bulbuli-lesson-audio-feedback`, `bulbuli.bouncy-hop.settings`, `wx-touch-mode`, `bulbuli.pro-coder.theme`, `bulbuli.pro-coder.git.mastery.v1` | settings, quiz mastery | `src/App.jsx:160,174`; `src/arcade/preferences.js:27-61`; `src/utils/mathHeroText.js:4`; `quiz/engine.js:77,211` |
| `bulbuli.feedback-asked.v1`, `bulbuli.pwa-banner-dismissed-at`, `bulbuli.pwa-installed` | prompt timing, install state | `src/session/feedbackPolicy.js:16`; `src/pwa/InstallPwaBanner.jsx:17`; `src/pwa/installPrompt.js:29` |
| sessionStorage `bulbuli.auth-return-to`, `bulbuli.save-banner-dismissed` | return path, banner | `src/auth/returnPath.js:3`; `src/auth/SaveProgressBanner.jsx:10` |
| Cache Storage `bulbuli-offline-v1` | only `/offline.html` | `public/sw.js:12-17` |
| IndexedDB `bulbuli-learning-*` | device id, learning events and records. **Code exists, but no production route to it was found** (the live entry is not in `src/games/registry.js` or imported by the app) | `src/learning/store/schema.js:19-58`; `src/games/world-explorer-live/index.jsx` |

`src/main.jsx:15-23` removes keys of a removed game.

## 4. Third parties

| Service | What happens | Evidence |
|---|---|---|
| Supabase | Auth and database above. Server logs, IP addresses and region are not visible in code | `src/supabaseClient.js` |
| Google Analytics 4 (`G-BWCEHNBE2P`) | Loaded **for every visitor, with no consent prompt**, except when the first page loaded is `/certificate/…` or `/auth/…`. Google signals and ad personalisation are disabled in code. Cookies, identifiers, IP handling and retention are set by GA and the property settings | `index.html:88-107` |
| GA on share page | Loaded unconditionally | `share/math-hero/index.html:43-54` |
| Google Fonts | Browser requests `fonts.googleapis.com` / `fonts.gstatic.com` (Google receives IP and browser details) | `index.html:109-113`; `share/math-hero/index.html:57-61`; `src/games/neon-velocity/index.jsx:26`; `src/features/voxelcraft/VoxelCraftStudio.jsx:24` |
| Google-hosted profile photo | Loaded from the URL in the account when shown | `src/avatars/usePlayerAvatar.js:28` |
| Any image URL typed in HTML Architect | The 3D scene fetches it, so that host receives the request. The editor suggests `picsum.photos` | `src/components/html_architect/HTMLArchitectCanvas.jsx:78,673-679`; `WorkspaceEditor.jsx:97` |
| Netlify (configured host) | Access logs not visible in code | `netlify.toml` |

The GA exclusion applies only to the first document load. No in-app client-side link to `/certificate/…` was found, but GA's "history change" page-view setting is unknown.

## 5. Text-to-speech, sharing, device features
- TTS uses the browser's `speechSynthesis` (for example `src/games/key-quest/index.jsx:286-293`, `src/arcade/mochiVoice.js`, `src/components/MathHeroMascot.jsx:73-78`). The reviewed calls speak app content. Some browser voices are network-based; that depends on the device.
- No microphone, camera or geolocation use found; the headers deny them (`netlify.toml`). `MediaRecorder` records game canvas or generated ads only (`src/games/neon-velocity/clip/clipExporter.js:138`, `src/promo/renderAdVideo.js:83`).
- Share and clipboard are user-initiated (`src/buddies/shareActions.js`). Invite links carry no player data (`src/buddies/shareLinks.js`). Certificate links carry a secret token (`src/achievements/links.js:14-16`); share pictures can include name and avatar per the privacy setting (`src/achievements/privacy.js`).
- Vibration, CPU count and device memory are read locally for effects and quality; the app code does not send them.

## 6. Age and consent
No age collection, age verification or parental-consent flow was found. A multiplication "grown-up check" guards some sign-in buttons (`src/auth/GrownUpGateButton.jsx`); the sign-in dialog and `/login` can be reached without it (`src/routes/Login.jsx`). No privacy or terms page was found in the app.

## 7. Cannot be known without the live systems
- Which migrations and the manual SQL have actually been run, and whether anything was changed in the dashboard.
- Effective grants and policies; whether `pg_cron` retention is enabled.
- Auth settings (email confirmation, providers, rate limits, CAPTCHA), log and backup retention, region, who has dashboard access, data processing agreements.
- GA property settings (retention, enhanced measurement, region controls, linked products).
- Netlify environment settings (including `VITE_ANALYTICS`), logs and injected snippets; whether the deployed build matches this source.

Read-only checks for the SQL editor:

```sql
select table_name, grantee, privilege_type from information_schema.role_table_grants
 where table_schema = 'public' and grantee in ('anon','authenticated') order by 1,2,3;
select table_name, column_name, grantee, privilege_type from information_schema.column_privileges
 where table_schema = 'public' and grantee in ('anon','authenticated') order by 1,2,3;
select tablename, policyname, roles, cmd, qual, with_check from pg_policies where schemaname = 'public';
select proname, pg_get_functiondef(oid) from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f';
```
