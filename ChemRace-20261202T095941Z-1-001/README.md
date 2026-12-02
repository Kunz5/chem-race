# Chem Rush

A two-player web game where you race someone else to name a compound from its
formula. H₂O appears, nine options appear with it, and whoever clicks *Water*
first takes the round. Best of three.

**Live: [chem-race.lovable.app](https://chem-race.lovable.app)**

Built with a classmate over about 25 hours across a month, 2025–26, and used in
study sessions at school.

> **Trying it on your own:** it needs two players. Open the link in a normal
> window and a private window, hit **Create Game** in one, then **Join Game** in
> the other with the five-character room code.

## Why a race

Naming compounds is the kind of drill people do slowly and half-attentively on
their own. Making it a race against the person sitting next to you changes how
hard they try. We were also short on time, and first-correct-answer-wins is the
smallest rule set that produces real competition.

## How a round actually works

Every action — creating a room, joining, starting a round, submitting an answer
— goes through one Supabase edge function (`supabase/functions/game-logic`)
running on the service-role key. The browser never writes game state directly
during play. In `submit-answer` the function:

- **stamps the time itself**, with `new Date().toISOString()` on the server. The
  client never sends a timestamp, so you cannot win by editing your own clock.
  When both players are correct, the two server timestamps are compared and the
  earlier one takes the round.
- **checks the answer server-side**, against `correct_answer` on the round row.
- **rejects players who are not in the room**, and refuses a second answer from
  someone who has already answered.
- **writes the scores itself**, rather than accepting a score from the client.

Clients then learn what happened through Supabase Realtime: both browsers
subscribe to their room's rows in `game_rooms` and `rounds`, so a round opening,
an answer landing and the score changing all arrive on the same change feed.

## A hole I found in it, and what it means

The server-side checking above is real. It is also undermined by the database
policy sitting underneath it.

The migration creates both tables with row-level security enabled and then opens
it completely:

```sql
CREATE POLICY "Allow all on rounds" ON public.rounds
  FOR ALL USING (true) WITH CHECK (true);
```

`rounds` is in the realtime publication and the client subscribes to it with no
column filter, so **the row that Supabase pushes to both browsers when a round
starts includes `correct_answer`** — it is sitting in React state before anyone
has clicked anything. Opening devtools and reading it beats the game, and the
server-side check does not notice, because you really are submitting the correct
answer.

The same policy allows the browser to write `game_rooms` directly with the
publishable key, which ships in the bundle. Setting your own score is one call.

So the validation is a good front door on a building with no back wall. The fix
is to stop the anon role reading `rounds` at all and have the edge function hand
the client only `formula` and `options`, releasing the answer when the round
closes — the validation logic itself does not need to change.

I am leaving this written down rather than quietly patched, because finding it
was the most useful thing I did on this project.

## Stack

React 18, TypeScript, Vite, Tailwind and shadcn/ui on the front end. Supabase
for Postgres, Realtime and edge functions. Deployed on Lovable. Realtime rides
WebSockets underneath; I did not write a socket server.

## Running it

```bash
npm install
cp .env.example .env     # fill in your own Supabase project values
npm run dev
```

The edge function and the migration under `supabase/` need deploying to your own
Supabase project for a local copy to do anything.

## Limits

- One question type: formula to name, from a fixed table of 20 compounds.
- Two players per room, exactly. No spectators, no larger groups.
- Three rounds per game, hard-coded.
- The security hole above is present in this code, not fixed in it.
- `src/test/` has vitest wired up and one placeholder assertion. There are no
  real tests.
- Built and used on one school network. Behaviour on high-latency connections is
  untested, and the server-timestamp tie-break has never been measured for
  fairness when two answers land within a few milliseconds of each other.

## Credit

Built with a classmate. The Lovable project is theirs; this repository is my
copy of the source and my write-up of it.

## Licence

MIT — see [`LICENSE`](LICENSE).
