# The BeatBoxed controller: its MIDI

The BeatBoxed controller firmware turns the FM-1 into the game's controller over USB MIDI. It shows up as
**BeatBoxed FM-1**: "FM-1" is what the web installers look for, and "BeatBoxed" is what the game looks for. It
makes no sound. Everything is on **MIDI channel 1**.

## From the FM-1

| What | MIDI |
| --- | --- |
| A key | A note, 53 (F3) to 79 (G5), on with velocity 100 and off. The keys are chromatic, as laid out: 16 white, 11 black |
| A knob turned | Relative CCs (binary offset: 64 + n clockwise, 64 - n back): KNOB1-4 are 74-77, SELECT 78, ALGORITHM 79, PRESETS 80 |
| MASTER | CC 7, 0 to 127 |
| A button | CC 20 (FX) to 33 (OCT+), in panel order: FX SEL ENV LFO EDIT GLO HOME SAVE ARP SEQ PLAY REC OCT- OCT+. 127 when pressed, 0 when let go |

Every key, knob and button always sends: there are no pages and no holds.

## To the FM-1

| What | MIDI |
| --- | --- |
| A key's light | Note on, same numbers (53-79): velocity 1-63 lights it dim, 64-127 lit; velocity 0 or note off turns it off |
| A button's light | CC 20-33: 64-127 lit, below that off (unlit buttons glow dimly) |
| Fullness | CC 102, 0-127 (the screen's ring) |
| The combo | CC 103 (the high 7 bits), then CC 104 (the low 7 bits); the screen redraws on 104 |
| A judgement | CC 105: 1 marvelous or perfect (or a hold kept), 2 great, 3 good, 4 miss (or a hold dropped); shown for a moment |
| The game's state | CC 106: 0 menu, 1 playing, 2 results. The screen shows the play view only while playing (and the game has spoken in the last 4 seconds) |
| All lights off | CC 123 |

A key that is held lights at once, before the game answers.

## What the game does with it

- Keys: white key *i* and black key *j* by row (`js/input.js`, `KEYS` and `KEY_OF`).
- Knob turns count for turn notes. MASTER is the game's volume. PLAY starts a track (the last one played, or the
  first) on the menu or the results screen, and HOME leaves one.
- Lights: the keys the next notes land on light dim as the notes come (Setup's "Lights come on": by default soon
  after the note appears on the highway, at least a beat ahead) and lit as they land (the last 30% of that, at
  least half a beat). On the zone levels that's the zone's four keys, and every black key, dim, for a black note.
- The screen gets the fullness, the combo and each judgement. It is extra colour: nothing on it is needed to play.

The update protocol (M-UPGRADE, SysEx) is Felucca's, unchanged, so Penumbra's, M-VAVE's and other web installers
can still install over this firmware.
