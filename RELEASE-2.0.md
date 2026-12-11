# BeatBoxed 2.0

A new game under the same controls: every song is now a real recording, played as a full band. The game:
**https://madmooneyham.github.io/BeatBoxed/**.

## Install

Nothing new to install. The 1.2 controller firmware plays 2.0 as it is (`beatboxed-fm1-1.2.fwsc`, from the game
page's FM-1 tab, any FM-1 web installer, or The Firmware Hub). Refresh the page once (Ctrl+F5) if it still shows
the old menu.

## Recorded songs, the StepMania way

- Each song is a folder of recorded audio stems plus a chart for each level. Nothing is synthesized while you
  play, so there are no more crackles or dropped voices.
- **18 tracks**: public-domain classics remade in modern styles, and an original:

| Song | Style |
| --- | --- |
| AuDHD | Original |
| Bacchanale | Trip hop |
| Beethoven's Fifth | Midtempo bass, and Electro house |
| Can-Can | Reggaeton |
| Canon in D | Festival house |
| Eine kleine Nachtmusik | Trap |
| Greensleeves | Lo-fi hip hop |
| Habanera | Latin dance |
| In the Hall of the Mountain King | Dubstep |
| Mars, the Bringer of War | Dubstep |
| Ode to Joy | Organic house |
| Scheherazade | Goa trance |
| Steamboat Bill | Electro swing |
| Swan Lake | Psytrance, and Trap |
| The Entertainer | Melodic dubstep |
| Toccata | Synthwave |

## Charts that follow the band

- Like a DDR chart, each section follows whichever instrument leads there, and each level can follow its own.
  The vocals are never charted.
- The levels ask what they did in 1.2: zones on Easy and Normal, the real keys on Hard and Expert, and knob
  turns that grow from playing themselves to the named knob, the right way.

## Fullness, the other way round

- A song starts as the full band. Only a real run of misses thins it out, one layer of instruments at a time,
  and playing your way back brings the layers back. A single miss mutes nothing.
- Knob turns sweep filters over the music.

## Scores

The songs are new, so their score boards start empty: scores from 1.2 don't carry over.

## For chart makers

`editor.html` is a chart editor, for tidying the automatic charts by hand.
`tools/bbimport.py` turns a song's stems (and MIDI, if any) into a song folder. SONGS.md has the details.

## Package

- No new firmware: the controller is still `beatboxed-fm1-1.2.fwsc`, identity `FM-1_76010200`.
- GPL-3.0-only; see LICENSING.md for where the code comes from.
