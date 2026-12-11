// Every song the game can play: the folders listed in songs/index.json (SONGS.md). Each is read once at start:
// its song.json and its four charts (small files; the audio loads only when a song is previewed or played).

import { loadSong } from './song.js';

let SONGS = [];

/** Read the song list and every song's folder. Returns the problems (a folder that didn't load), if any. */
export async function loadLibrary(root = 'songs/') {
  const r = await fetch(root + 'index.json', { cache: 'no-cache' });
  const ids = r.ok ? await r.json() : [];
  const bad = [];
  const list = await Promise.all(ids.map(async (id) => {
    try { return { ...(await loadSong(`${root}${id}/`)), origin: 'builtin' }; } catch (err) { bad.push(`${id}: ${err.message || err}`); return null; }
  }));
  SONGS = list.filter(Boolean);
  return bad;
}

/** All songs, in the list's order. */
export function allSongs() { return SONGS; }
