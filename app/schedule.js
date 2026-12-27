// The day and the box rules: how far a word moves on each answer, and the day it is due again.
// Days are YYYY-MM-DD strings and are counted in UTC, so the answer does not depend on the
// time zone the phone is set to. The day is always passed in: this module reads no clock.

// Days until a word is due again, by the box it is put in.
export const INTERVALS = { 1: 1, 2: 3, 3: 7, 4: 14, 5: 30 };

// The day n days after day (YYYY-MM-DD). Date.UTC counts days past the end of a month and year.
export function addDays(day, n) {
  const [y, m, d] = day.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + n));
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dayOfMonth = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${dayOfMonth}`;
}

// The progress after one answer. The progress handed in is not changed: the result is a new
// object, and every word and field the answer does not name is copied over as it was.
export function answerWord(progress, dutch, knew, day) {
  const prev = progress.words?.[dutch];
  const box = knew ? (prev ? Math.min(prev.box + 1, 5) : 1) : 1;
  const misses = knew ? (prev ? prev.misses : 0) : (prev ? prev.misses : 0) + 1;
  const due = addDays(day, INTERVALS[box]);
  const started = prev?.started ?? day;
  return {
    ...progress,
    words: { ...progress.words, [dutch]: { ...prev, box, due, misses, started } },
  };
}
