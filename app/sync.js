// The merge of two progresses, word by word (the spec's "The merge": C09.12 to C09.16). Each word
// that both progresses have keeps the one entry that answered last, whole; a word only one has is
// kept as it is. Everything else is the first argument's, so the device's own settings and pairs
// stay with it. The module reads no clock, no storage and no network: the caller passes the two
// progresses in and stores what comes back.

// Whether entry a of a word wins over entry b: the later answer; with the same moment, the lower
// box, then more misses, then the earlier due day, then the earlier start. Moments and days are
// texts of one length, so the later is the greater text. Two entries equal in all five: b wins,
// so mine's is kept.
function wins(a, b) {
  if (a.at !== b.at) return a.at > b.at;
  if (a.box !== b.box) return a.box < b.box;
  if (a.misses !== b.misses) return a.misses > b.misses;
  if (a.due !== b.due) return a.due < b.due;
  return a.started < b.started;
}

// The progress of the two together. Each word either has; of one both have, the entry that wins,
// as it is, with nothing added up. The pairs, the settings and every other field are mine's. Neither
// progress handed in is changed.
export function mergeProgress(mine, theirs) {
  const dutch = new Set([...Object.keys(mine.words), ...Object.keys(theirs.words)]);
  const words = Object.fromEntries(
    [...dutch].map((word) => {
      const ours = Object.hasOwn(mine.words, word) ? mine.words[word] : undefined;
      const other = Object.hasOwn(theirs.words, word) ? theirs.words[word] : undefined;
      if (ours === undefined) return [word, other];
      if (other === undefined) return [word, ours];
      return [word, wins(other, ours) ? other : ours];
    }),
  );
  return { ...mine, version: 2, words };
}
