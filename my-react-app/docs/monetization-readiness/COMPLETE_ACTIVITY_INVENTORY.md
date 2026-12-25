# Complete activity inventory (from source, 2026-12-25)

Depth: D = content and answer keys reviewed in depth; S = sampled; N = not reviewed (automated tests / static scan only). Nothing was tried in a browser.

## Home catalogue cards (src/catalog/learningCatalog.js)
| Card | Modes / route | Persistence (static) | Depth |
|---|---|---|---|
| Math Hero | math-hero, math-hero-pro, math-hero-pro-plus (/games/<id>) | useGameProgress | D (Pro, Pro+ generators); S (Starter) |
| Shape Explorer | /games/shape-explorer | useGameProgress/local | S |
| Adventure Run | bouncy-hop: count, letters; 2 modes marked comingSoon in the base file, completed by adventureModes.js | yes | S (targets, letter sets) |
| Sky Typewriter | /games/sky-typewriter | yes | S (word list) |
| Key Quest | /games/key-quest | yes | D (content) |
| HTML Architect | /play/html-architect | yes | N |
| Math Master | /games/math-master (100 questions, 10 levels) | yes | D |
| Pro Coder | /quiz/?course=html, css, javascript, python, git, web | theme and Git mastery only | D (questions/keys); S (lessons) |
| 3D Game Studio | /game (VoxelCraft, src/features) | not checked | N |
| RoboForge | /games/roboforge-3d | yes | N |

Question counts: HTML 70/10 levels; CSS, JavaScript, Python, Web 36/6 each; Git & GitHub 279/24. Total 493.

## Reachable outside the catalogue
- /games/neon-velocity, /games/skyward-explorer (archived, direct URL). N
- /play/brain-challenge: 5 puzzle kinds, 4 levels. D (question data and number rules)
- /drive (driving game). N
- RoboStudioHub and WebBotBuilder (src/arcade, loaded by ArcadeHome). N
- Subject pages /math, /coding, /typing, /creative-design. N
- Git practice modes inside the quiz (commands, handbook, troubleshooting, workflows, missions, mastery). N

## In the repository but not in the registry (dev-preview or unused; not shipped activities)
sky-science (D/S on draft content), world-explorer and world-explorer-live (N/S), shape-hunt (N), shape-sorting (N), discovery-labs (D on content).

## Claude Code learning content
No standalone module found. Git course levels 23-24 cover AI coding assistants; two questions mention Claude Code, both about shell PATH.
