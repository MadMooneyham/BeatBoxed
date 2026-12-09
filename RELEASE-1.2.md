# BeatBoxed 1.2

Standard scoring, failing if you want it, more hype, score boards and stats, and a new controller firmware that
puts all of it on the FM-1's screen. The game: **https://madmooneyham.github.io/BeatBoxed/**.

## Install

- From the game page: Your FM-1, "Install". The page notices the new controller by itself once it restarts.
- Or install `beatboxed-fm1-1.2.fwsc` (attached) with any FM-1 web installer, or from The Firmware Hub.

The 1.0 controller still plays everything; the FM-1 tab offers the update. The new one's screen says
`CONTROLLER 1.2`.

## Scoring

- Five judgements: **marvelous** (25 ms), **perfect** (50 ms), **great** (100 ms), **good** (150 ms) and miss.
- A perfect song scores **1,000,000**, shared evenly over every note, knob turn and hold's end. The combo doesn't
  multiply it: the score says how well you played, not how long the run was.
- Holds: kept to the end, **OK!**; let go early, **NG**. NG never breaks the combo, but it costs the full combo.
- Grades **AAA** (990,000) to **D**, **E** for a failed song, and the full-combo lamps **FC**, **PFC** (nothing
  under perfect) and **MFC** (all marvelous).
- Scores from 1.1 and earlier used the old points and don't carry over.

## Failing, if you want it

No-fail is still the default. Setup, "Challenge", adds:

- **Life gauge**: misses drain it, good hits fill it back up, the screen's edges throb red when it's low, and an
  empty gauge ends the song.
- **Sudden death**: one miss ends it.

A failed song drains to grey and slams **FAILED**.

## Hype

Marvelous hits in rainbow, a combo counter that punches on every hit (gold at 50, rainbow at 100), light rays at
the big milestones, a rolling score, and a finish with rays and fireworks for a full combo.

## Score boards and stats

- A top 10 for every song at every level, under the name you set in Setup. The menu shows your best grade, and
  the song's preview its top five.
- A new **Stats** tab: plays, clears, time played, best combo, every judgement, grades and lamps, your best on
  each song, and your latest plays.
- Everything stays in your browser.

## The controller, 1.2

- The FM-1's screen shows all seven judgement words, the score, and the life gauge when failing is on.
- Combo milestones flash the ring.
- The song's end shows FAILED, CLEAR, or the full-combo lamp in turning rays; then the results: the grade, the
  lamp and the score.
- PLAY and HOME light up where they do something.
- The game and the controller say hello (CC 118), so the game knows which one it's talking to. PROTOCOL.md has
  the new messages.

## The classics

Each classic keeps the composer's own notes: the arrangements change only the style and the rhythm, so nothing
added sounds out of place.

## Package

- `beatboxed-fm1-1.2.fwsc`, identity `FM-1_76010200`, with the update loader.
- GPL-3.0-only; see LICENSING.md for where the code comes from.
