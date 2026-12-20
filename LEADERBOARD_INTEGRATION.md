# Arcadia Leaderboards

Arcadia uses one shared leaderboard system for every game. The server stores one personal best per user and game, and the public endpoint returns the top 10 active accounts.

## Current game IDs

- Snake: `snake`
- Road Hopper: `road-hopper`
- Brick Breaker: `brick-breaker`
- Asteroid Drift: `asteroid-drift`
- Space Defender: `space-defender`
- Cloud Hop: `cloud-hop`
- Sky Climber: `sky-climber`
- Memory Match: `memory-match`
- Minesweeper: `minesweeper`
- Simon Sequence: `simon-sequence`
- Mole Mania: `mole-mania`
- Bubble Burst: `bubble-burst`
- Tower Stack: `tower-stack`
- Neon Dash: `neon-dash`
- Orbit Guard: `orbit-guard`
- Reaction Rush: `reaction-rush`
- Laser Logic: `laser-logic`
- Lunar Lander: `lunar-lander`
- Tidal Sorter: `tidal-sorter`
- Rail Switch: `rail-switch`
- Prism Maze: `prism-maze`
- Orbit Courier: `orbit-courier`

Use a permanent lowercase game ID containing only letters, numbers, and hyphens. Do not change an ID after scores have been collected.

## Add a leaderboard panel to a future game

Add this markup inside the game's section:

```html
<section class="leaderboard-panel" data-leaderboard="my-game-id">
  <div class="leaderboard-heading">
    <h3>Leaderboard</h3>
  </div>
  <ol data-leaderboard-entries></ol>
  <p class="leaderboard-status" data-leaderboard-status aria-live="polite"></p>
</section>
```

The shared `leaderboards.js` file automatically loads and renders the top 10 entries for every element with `data-leaderboard`.

## Submit a score

When a game run has ended and its final score is known, call:

```js
window.ArcadiaScores.submit("my-game-id", finalScore);
```

Scores must be non-negative integers. The API accepts values up to 1,000,000,000. Players must be logged in to submit a score; the public leaderboard can be viewed without logging in.

Only call this once per completed run, not on every frame or score update. By default, the database keeps the highest score for that user and game, so a lower result never replaces a personal best. Memory Match, Laser Logic, and Prism Maze are exceptions that keep the lowest result.

**Special cases — Memory Match, Laser Logic, and Prism Maze:** Memory Match and Laser Logic submit the number of moves; Prism Maze submits its elapsed solving time in whole seconds. Lower values are better, and these leaderboards sort ascending. Keep the special comparison in the worker if you add another game where lower values are better.

For elements added dynamically after page load, call:

```js
window.ArcadiaScores.mount(gameContainer);
```

## Current limitations

The browser submits the completed score to the API, which validates its format, range, user session, and submission rate. Because the game itself runs in the browser, a determined player could still alter client-side game state or submit a fabricated score. A fully cheat-resistant competitive leaderboard would require server-authoritative game simulation or replay verification.


## Games ranked by fewest moves

Memory Match and Laser Logic store the number of moves; Prism Maze stores the solving time in whole seconds. All three rank the lowest result first. Other games use higher-is-better scoring by default.


## Laser Logic: separate hint categories

Laser Logic submits each completed run to exactly one of two independent IDs:
- `laser-logic-no-hints`: runs completed without using any hint.
- `laser-logic-hints`: runs completed after using at least one hint.

Both leaderboards rank the lowest move count first. Each account keeps one personal best per category.
