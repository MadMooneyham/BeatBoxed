# The BeatBoxed controller: its MIDI

The BeatBoxed controller firmware turns the FM-1 into the game's controller over USB MIDI. It shows up as
**BeatBoxed FM-1**: "FM-1" is what the web installers look for, and "BeatBoxed" is what the game looks for. It
makes no sound. Everything is on **MIDI channel 1**.

A computer can keep showing the first name it saw for the FM-1: every firmware on it has the same USB IDs and no
serial number. So the game also says hello to any port with "FM-1" in its name. It takes that port as the
controller only if it gets two right answers in a row, each a protocol of 2 or more within a second. (Penumbra
sends CC 118 too, for its A/B blend, so a single answer isn't enough.)

## From the FM-1

| What | MIDI |
| --- | --- |
| A key | A note, 53 (F3) to 79 (G5), on with velocity 100 and off. The keys are chromatic, as laid out: 16 white, 11 black |
| A knob turned | Relative CCs (binary offset: 64 + n clockwise, 64 - n back): KNOB1-4 are 74-77, SELECT 78, ALGORITHM 79, PRESETS 80 |
| MASTER | CC 7, 0 to 127 |
| A button | CC 20 (FX) to 33 (OCT+), in panel order: FX SEL ENV LFO EDIT GLO HOME SAVE ARP SEQ PLAY REC OCT- OCT+. 127 when pressed, 0 when let go |
| Hello's answer | CC 118 = the protocol it speaks: 2 from controller 1.2 (1.0 doesn't answer, which means 1) |

Every key, knob and button always sends: there are no pages and no holds.

## To the FM-1

| What | MIDI |
| --- | --- |
| A key's light | Note on, same numbers (53-79): velocity 1-63 lights it dim, 64-127 lit; velocity 0 or note off turns it off |
| A button's light | CC 20-33: 64-127 lit, below that off (unlit buttons glow dimly) |
| Fullness | CC 102, 0-127 (the screen's ring) |
| The combo | CC 103 (the high 7 bits), then CC 104 (the low 7 bits); the screen redraws on 104 |
| A judgement | CC 105: 1 perfect, 2 great, 3 good, 4 miss, and from 1.2: 5 marvelous, 6 OK! (a hold kept), 7 NG (a hold dropped); shown for a moment. (To 1.0 the game sends marvelous and OK! as 1, NG as 4) |
| The game's state | CC 106: 0 menu, 1 playing, 2 results. The play view shows only while playing (and the game has spoken in the last 4 seconds); the results stay up until the state changes or USB goes |
| Life (1.2) | CC 107, 0-127: the life gauge, drawn when failing is the life gauge |
| Failing (1.2) | CC 108: 0 off (the screen shows fullness), 1 the life gauge, 2 sudden death |
| The score (1.2) | CC 109, 110, 111: 7 bits each, high first (up to 2,097,151); the screen redraws on 111 |
| The grade (1.2) | CC 112: 0 AAA, 1 AA, 2 A, 3 B, 4 C, 5 D, 6 E; sent before the results state |
| The lamp (1.2) | CC 113: 0 clear, 1 FC, 2 PFC, 3 MFC, 4 failed; sent before the results state |
| A moment (1.2) | CC 114: 1 FAILED, 2 CLEAR, 3 FC, 4 PFC, 5 MFC (held until the results), 6 a combo milestone (the ring flashes) |
| Hello (1.2) | CC 118, any value: the controller answers with its protocol (above) |
| All lights off | CC 123 |

A key that is held lights at once, before the game answers.

## What the game does with it

- Keys: white key *i* and black key *j* by row (`js/input.js`, `KEYS` and `KEY_OF`).
- Knob turns count for turn notes. MASTER is the game's volume. PLAY starts a track (the last one played, or the
  first) on the menu or the results screen, and HOME leaves one.
- Lights: the keys the next notes land on light dim as the notes come (Setup's "Lights come on": by default soon
  after the note appears on the highway, at least a beat ahead) and lit as they land (the last 30% of that, at
  least half a beat). On the zone levels that's the zone's four keys, and every black key, dim, for a black note.
- The screen gets the fullness, the combo, each judgement, the score and the life gauge; the song's end (FAILED,
  CLEAR, or the full-combo lamp in rays); then the grade, the lamp and the score on the results. It is extra
  colour: nothing on it is needed to play.
- Buttons: PLAY and HOME light on the menu and the results, HOME during a song.
- The game says hello when the controller connects; on no answer (1.0) the FM-1 tab offers the update, and the
  game sends 1.0 only what it knows.

The update protocol (M-UPGRADE, SysEx) is Felucca's, unchanged, so Penumbra's, M-VAVE's and other web installers
can still install over this firmware.
