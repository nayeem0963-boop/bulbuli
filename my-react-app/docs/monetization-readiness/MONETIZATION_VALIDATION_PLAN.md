# Monetization validation plan

No payment, price page, paywall or new tracking. Thresholds below are proposed decision rules, not
forecasts or benchmarks; the owner should agree them before any test starts.

## Measurement available
- Google Analytics is being removed, so it is not a source.
- `game_events`: game started, completed, exited early, exited, favorited, unfavorited, feedback sent. No
  visitor id, so **no unique users, retention or conversion funnels**. Courses and Brain Challenge are not
  instrumented. Browsers sending Do Not Track / Global Privacy Control are not counted (current change).
  Anyone can insert rows, so counts can be polluted. The `game_funnel_30d` view gives per-game figures.
- Search-engine webmaster tools (search impressions and clicks), if the owner sets them up.
- Interviews and written responses from adults who agree to take part.

## Hypotheses
| # | Hypothesis | How measured | Continue if |
|---|---|---|---|
| H1 | Parents see value in a per-skill progress report | Show a mock-up to 15 parents | 8 or more name a decision they would make with it |
| H2 | Some would pay for it | Same interviews: ask for a concrete commitment (e.g. join a waiting list run by the operator) | 5 of 15 commit; stated interest alone does not count |
| H3 | Teachers or centres would use a class view | 8 educator conversations | 3 agree to a free supervised trial |
| H4 | Bangla availability matters to the audience | Language of `game_started` events over 30 days, plus interviews | 30% or more Bangla starts, or interviews name it as a reason to use |
| H5 | Children can get through a first round | Early exits divided by starts, per game, 30 days | Under 30% for games with at least 100 starts |
| H6 | Search can bring new families | Webmaster tool, 90 days after the sitemap is submitted | Non-brand impressions and clicks on subject pages, rising month on month |

## Order
1. Prerequisites: operator named, privacy text published, contact address, a way to store consented replies
   and delete them. Recruit adults only; collect no child data for research.
2. H4 to H6 passively, then H1 to H3.
3. Only after H1/H2 or H3 pass: check payment-provider availability for the operator's actual country and
   legal form, tax duties and consumer rules for sales to parents or schools. The operator country is
   unknown, so feasibility cannot be assessed now.

## Stop conditions
Do not proceed if value depends on selling rewards, restricting existing free content, profiling children
or advertising.
