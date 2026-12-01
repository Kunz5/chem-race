# ChemRace

A real-time multiplayer web app where students race each other to balance
chemical equations and solve stoichiometry problems. Everyone sees the same
question at the same moment, answers are submitted live, and the leaderboard
re-sorts as they arrive.

**Live: [chem-race.lovable.app](https://chem-race.lovable.app)**

Built with a classmate over about 25 hours across a month, 2025–26, for use in
school study sessions.

## Why fastest-finger-first

The format was a deliberate choice rather than a technical one. Balancing
equations is the kind of drill that students will do slowly and without much
attention on their own; making it a race against the person next to them
changes how hard they try. We were also short on time, and a
first-correct-answer-wins loop is the smallest rule set that produces real
competition.

## How it works

- **Shared game state.** Every player subscribes to the same Postgres table
  through Supabase Realtime, so a question appearing, an answer landing and the
  round closing all reach every client off the same change feed rather than
  each browser polling on its own clock.
- **Live leaderboard.** Scores are derived from the submissions table, so the
  ordering updates as answers come in instead of at the end of a round.
- **Answer checking.** <!-- CHECK: one sentence, and only if it is true -- does
  the answer key live in the database (a Postgres function or an edge function),
  or does the browser decide and report the result? If it is server-side, say so
  plainly here, because that is the part worth pointing at. If it is client-side,
  say that instead, or delete this bullet. Do not claim anti-cheat the code does
  not do. -->

## Stack

React and TypeScript on the front end, Supabase for Postgres and Realtime,
deployed on Lovable. Supabase Realtime carries the live updates over WebSockets.

## Limits

- One subject area: balancing equations and stoichiometry.
- Built for a classroom on one network. It has not been tested with players on
  high-latency connections, and the fastest-finger ordering has not been
  measured for fairness under variable latency.
- No account system beyond what a session needs.

## Licence

MIT — see [`LICENSE`](LICENSE).
