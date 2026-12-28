# Day 10 — The login and the copy at Supabase

**Phase:** 4 · **Depends on:** Day 9 · **Expected PRs:** 7

## Goal
Whoever signs in on two devices has the same progress on both, and without a login, a connection or
Supabase the page works as it did.

## In scope
- `supabase/progress.sql`, new: the table and its rules. The maintainer runs it.
- `app/supabase.js`, new: the project's address and its publishable key, and nothing else.
- `app/sync.js`: the requests as data, the copy written and read back, one exchange with Supabase through
  a function it is given, and the merged words taken into the page's state.
- `app/login-view.js`, new, and `app/views.js`: the login and what has been sent, on Today.
- `app/main.js`: the only `fetch` to Supabase, the saved login, and when an exchange starts.
- `tests/fake-page.js`, new: the faked page of `tests/main.test.js`, moved, for every test that runs `main.js`;
  `tests/fake-table.js`, new: an `ask` that plays the table and the login.

## Out of scope
- Making the Supabase project and the account, and switching sign-ups off — the maintainer, before Track A.
- Signing up, a forgotten password, a link by e-mail, a second account — `plan.md` has one account, made by hand.
- Sending the settings or the pairs saved before Day 8 — `plan.md` keeps them with each device.
- A login at any address but `https://woordjes.yusup.dev`, a local copy included — `plan.md`, "Constraints".
- Changing the committed file, its offer, or the rules of the boxes, the days and a session.
- `index.html`: its rules for `input`, `button` and `.wide` serve the form as they are.

## Tracks

| Track | Owner | Work |
|---|---|---|
| 0 | | the shared faked page; what must stay true without a login, and the table's rules: C10.1–C10.3 |
| A | | the requests, the copy and one exchange, called by no page: C10.4–C10.10; `tests/fake-table.js` |
| B | | Today with a login, drawn by no page yet: C10.11–C10.13 |
| C | | the page with a login that is already saved sends and fetches: C10.15, C10.16, C10.18–C10.21 |
| D | | the form and `Sign out`: C10.14, C10.17, C10.22 |

Every merge is published to the phone. After A and B nothing changes there, since `main.js` hands the views
no `login`. After C nothing changes either: no device holds a login, and without one `main.js` still hands
the views `null`. D shows the form, and with it switches everything on. Track A may pass 400 changed lines,
most of them tests: it is then split after C10.6, not marked `Oversized:`.

**Before Track A, the maintainer:** makes the project, runs `supabase/progress.sql` in its SQL editor,
makes the account (e-mail and password, confirmed), switches new sign-ups off, and gives the project's
address and its publishable key (`sb_publishable_…`). Never the secret key or the password. Track 0
needs none of it.

Given on 2026-12-28, both public by design: `https://swwnhnszqvpeswtuxiif.supabase.co` and
`sb_publishable_XxpwSQdWDXuNUwoJueewCg_3ns3jOHw`. Seen the same date with that key: sign-ups are off
(`disable_signup: true`), and the table is there, made by the maintainer from `supabase/progress.sql`.
The account is made and can sign in.

## The table

One row for each account. `supabase/progress.sql` holds this and nothing else:

```sql
create table public.progress (
  account uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  rev integer not null check (rev > 0),
  copy jsonb not null
);
alter table public.progress enable row level security;
revoke all on table public.progress from anon, authenticated;
grant select, insert, update on table public.progress to authenticated;
create policy "Each account has its own row" on public.progress
  for all to authenticated
  using ((select auth.uid()) = account)
  with check ((select auth.uid()) = account);
```

- **`copy`** is `{"version":2,"words":{…}}`: the words as `writeProgress` writes them, without `pairs` and
  `settings`.
- **`rev`** counts the writes. A device writes only over the `rev` it last read, so it has merged what is
  there before it replaces it. The rule of the merge is then in one place, `mergeProgress`, and the SQL
  holds no second copy of it (H09.3).

## The requests

Each goes to the project's address with the header `apikey: <publishable key>`; one with a body also has
`Content-Type: application/json`. "Bearer" is `Authorization: Bearer <access token>`.

| Request | Method and path | More headers | Body | Answer that counts as done |
|---|---|---|---|---|
| sign in | `POST /auth/v1/token?grant_type=password` | | `{"email":…,"password":…}` | 200 with `access_token` and `refresh_token` |
| refresh | `POST /auth/v1/token?grant_type=refresh_token` | | `{"refresh_token":…}` | the same |
| sign out | `POST /auth/v1/logout?scope=local` | Bearer | | not looked at |
| fetch | `GET /rest/v1/progress?select=rev,copy` | Bearer | | 200 with a list: empty, or one row |
| first write | `POST /rest/v1/progress` | Bearer, `Prefer: return=minimal` | `{"rev":1,"copy":…}` | 201; 409 is "someone wrote first" |
| next write | `PATCH /rest/v1/progress?rev=eq.<n>&select=rev` | Bearer, `Prefer: return=representation` | `{"rev":<n+1>,"copy":…}` | 200 with one row; an empty list is "someone wrote first" |

## The names the tracks share

| File | Exports |
|---|---|
| `app/supabase.js` | `ADDRESS`, without a slash at its end, and `KEY` |
| `app/sync.js`, the requests | `signInRequest(email, password)`, `refreshRequest(refresh)`, `signOutRequest(access)`, `fetchRequest(access)`, `firstWriteRequest(access, copy)`, `nextWriteRequest(access, rev, copy)`; each gives `{ method, url, headers, body }`, `body` a string, or `undefined` when there is none |
| `app/sync.js`, the copy | `copyOf(progress)`; `readCopy(copy)`, which gives `{ words }` or `{ problem }`, `"newer"` or `"unreadable"` |
| `app/sync.js`, the rest | `exchange` (below); `takeIn(state, words, save)` (C10.11) |
| `app/login-view.js` | `loginView(login)`, the section's HTML without the sentence of `null` and the download |

## One exchange

`exchange({ progress, login, known, ask, keep })` in `app/sync.js`. `ask(request)` resolves to
`{ status, body }`, `body` the parsed JSON or `null`, or to `null` when there was no answer; it never rejects.
`login` is `{ access, refresh }` and nothing more, and so is what `keep(login)` is given: the renewed login.
`known` is the `{ rev, words }` of the row as the last exchange left it, or `null`.

1. Without `known`, fetch. With it, go on from it: the answers of a session do not each fetch the copy.
2. Merge, with `mergeProgress(progress, copy)`: the device first, the copy second (H09.1).
3. When the merged words are the copy's, write nothing. Two entries are the same when their `box`, `due`,
   `misses`, `started` and `at` are; the order of the words says nothing. No row and no words: write nothing.
4. Otherwise write. When someone wrote first, forget `known` and go back to 1, at most three writes in all.
5. A 401 on a fetch or a write: refresh once in the exchange, `keep` the new login **before** anything else
   is asked, since the old refresh token is used up, and ask again.

It resolves to `{ result, words, known }`, `words` the merged words, or `progress`'s own when nothing was read.
`known` is the row's `rev` and words after `sent`, and `null` after any other result or when there is no row:

| `result` | When |
|---|---|
| `sent` | the copy holds the merged words |
| `unsent` | no answer; any other status or body than the table's, a row without a whole `rev` above 0 or without `copy` among them; three writes lost; a second 401 |
| `ended` | the refresh is answered 400, 401 or 403 |
| `newer` | the copy's `version` is above 2; nothing is written |
| `unreadable` | `readProgress` refuses the copy for another reason; nothing is written |

## On the device

- **The login** is one JSON value in `localStorage` under `woordjes-login`, beside the progress:
  `{"email":…,"access":…,"refresh":…,"sent":…}`. It stays until the user signs out or Supabase refuses the
  refresh token; the access token alone ends after an hour, Supabase's default. The password is never
  stored. A value that cannot be read counts as signed out.
- **The storage has the login, not the page's memory.** `main.js` reads `woordjes-login` before each exchange,
  each `keep` and each press that changes a word, and writes back only what it changes: `keep` the two
  tokens, a press `sent`. When the value is gone it writes nothing, and the page is signed out.
  A storage that refuses one of these writes stops nothing: the next card comes, and the exchange goes on.
- **`sent`** is `false` from the sign-in, and from each press that changes a word. It becomes `true` when an
  exchange gives `sent`, no press changed a word since that exchange started, and the saved progress, read
  again before `takeIn` saves, holds no word that the exchange's words lack or have with an earlier `at`
  (another page may have saved one). No other result changes it. It is saved, so a page opened without a connection still says what is true.
- **An exchange starts** after a sign-in; when the page is opened or looked at again; and after a press that
  changed a word (an answer, the loaded offer, a restart). One runs at a time: what asks for one meanwhile
  starts one more when it is done. None starts signed out, at another address, or with progress that cannot
  be read.
- **`known` is in the page's memory only.** An exchange started by a press is given the last one, if the saved
  refresh token is still the one saved when that exchange ended. Any other is given `null`, so it fetches; one
  that waited fetches if any of what asked for it would.
- **An exchange belongs to the login it started with.** It is dropped when the saved login is gone, or when its
  refresh token is not the one the exchange last stored or, before it stored any, the one it started with.
  A dropped exchange changes nothing: its `keep`, its words, its `known` and its result are gone, and a new
  login's first exchange does not wait for it. What waited for it starts an exchange that fetches, with the
  login that is saved then, if there is one, or waits for the one that is running.
- **A request ends after 20 seconds,** the reading of its body included: it is broken off (`AbortController`)
  and had no answer. The time is one `setTimeout`, cleared by an answer.
- **A sign-in** is asked once at a time: a second press of `Sign in` meanwhile does nothing. When the storage
  refuses the new login, the page stays signed out and says `Signing in did not work. Try again later.`
- **What comes back** is merged once more into the state, by `takeIn`, since cards may have been answered
  meanwhile, and saved. The screen is drawn again only when it is Today: an open card, its place and
  the session's cards stay.
- **While a login field holds text, nothing redraws Today** but a press or the sign-in's answer: not coming back
  to the page, since a password manager is another app, and not the offer when it arrives.

## Today, exactly

`data.login` is `null` at any other address, `{ state: "out", email, message }` or
`{ state: "in", email, line }`. The section stands last on Today, below the card front:

| `data.login` | What Today shows there |
|---|---|
| `null` or not given | as before this Day: `Your progress is only on this phone.` and `Download my progress`, once a word is started |
| `out` | `Sign in to have the same progress on your phone and your computer.`; the message, when there is one; a form with an e-mail field, a password field and the button `Sign in`; `Download my progress`, once a word is started |
| `in` | `Signed in as <email>`; the line; the button `Sign out`; `Download my progress`, once a word is started |

| `line` | When |
|---|---|
| `Everything has been sent.` | the saved `sent` is `true` |
| `Not everything has been sent. It goes with your next answer, or when you open this page again.` | it is `false` |
| `The copy was saved by a newer version of the page. Close the page and open it again.` | the last result was `newer` |
| `The copy cannot be read, so nothing is sent over it.` | the last result was `unreadable` |

| `message` | When |
|---|---|
| `The e-mail address or the password is not right.` | the sign-in is answered 400 |
| `Signing in did not work. Try again later.` | any other answer, or none |
| `Your login has ended. Sign in again.` | the result was `ended` |

The last two go before the first two, until another exchange gives another result, or a sign-out.

With progress that cannot be read, Today is C08.19's and has no login.

## Acceptance criteria
Tick each box in the closing PR once its evidence is in it; under a box left unticked, write
`Not proven: <why>` (`specs/README.md`, "Evidence at the close").
- [ ] C10.1 **hold** — With `main.js` run on a faked page that has no `location`, on one whose origin is
      `https://yusuprozimemet.github.io`, and on one at `https://woordjes.yusup.dev` with no saved login: a
      session of two cards runs to its end, `fetch` was asked for `words/words.csv`, `words/groups.csv`,
      `words/links.csv` and `progress/progress.json` and nothing else, and the storage holds the key
      `woordjes` alone. To break, one each: `save` writes a second key; `show` fetches one more address.
      Test: `C10.1:`
      Plan: N29 "nobody is signed in, a session runs as it did before Phase 4"; N32 "never at an address shared with another site"
- [ ] C10.2 **hold** — C01.5's test passes with the new code: no file of `app/` but `main.js` reads the
      clock, the page or the storage, or calls `fetch(`. To break: `app/sync.js` calls `fetch(` itself.
      Plan: P03 "No file of `app/` except `main.js` reads the clock, the page or the storage"
- [ ] C10.3 **hold** — `supabase/progress.sql`, read without its comments and with its white space made
      single, is the SQL of "The table", statement by statement. To break, one each: the line that enables
      row level security taken out; `anon` given `select`; the policy's `with check` made `true`.
      Test: `C10.3:`
      Plan: N30 "Each row of the table can be read and written only by the account it belongs to."
- [ ] C10.4 **new** — The six requests of "The requests" are built by functions of `app/sync.js`, each
      equal in the test to its method, whole URL, headers and parsed body written out there, for an e-mail
      address and a password holding `"`, `&` and `é`. The password is in the body of the sign-in alone.
      Red today: `app/sync.js` gives none of them.
      Test: `C10.4:`
      Plan: N30 "Each row of the table can be read and written only by the account it belongs to."
- [ ] C10.5 **new** — `app/supabase.js` exports an address that is `https://<letters and digits>.supabase.co`
      and a key that starts with `sb_publishable_`, and no file of `app/` or `supabase/` holds `sb_secret_`,
      `service_role` or a text that starts `eyJ`. Red today: no `app/supabase.js`.
      Test: `C10.5:`
      Plan: none — `plan.md` lets no secret key into the repository, and no commitment lists it
- [ ] C10.6 **new** — The copy written for a progress with two words, a pair and changed settings is
      `{ version: 2, words }` with those two words and no other field. Read back it gives the same words;
      with `version` 3 it gives `newer`; and `null`, a list, one without `words` and one with a word in box
      9 give `unreadable`. Red today: `app/sync.js` writes no copy.
      Test: `C10.6:`
      Plan: P18 "The saved progress carries a version"; N28 "merges what it holds and replaces nothing"
- [ ] C10.7 **new** — With an `ask` that plays the table, `exchange` gives `sent` and: with no row, one
      first write of the device's words; with a row holding another word, one next write at that `rev` with
      both words, and both in `words`; with a row holding the same words in another order, a fetch and no
      write; with no row and no words, a fetch and no write; with the `known` of the exchange before and one
      more answer, a next write and no fetch. Red today: no `exchange`.
      Test: `C10.7:`
      Plan: N28 "The first sign-in on a device merges what it holds and replaces nothing."; N27 "An answer is saved on the device first and then sent"
- [ ] C10.8 **new** — When another device writes between the fetch and the write, for a first write (409)
      and for a next write (an empty list), `exchange` fetches again and the row ends with each word's
      newest answer: the other device's later answer to a word stays, and this device's later answer to
      another is in. An older answer sent with an old `known` never replaces a newer one. When every write
      loses, there are three and the result is `unsent`. Two devices that exchange in turn, in both orders,
      end with the same words. Red today: no `exchange`.
      Test: `C10.8:`
      Plan: N31 "an older answer never replaces a newer one there."; N25 "the order of the two makes no difference to the words"
- [ ] C10.9 **new** — A fetch answered 401 is followed by one refresh, then `keep` with the new tokens, then
      the fetch with the new access token, in that order, and the result is `sent`; the same for a write
      answered 401. A refresh answered 400, 401 or 403 gives `ended`; one answered 500, or not at all,
      gives `unsent`; a second 401 gives `unsent` with no second refresh. Red today: no `exchange`.
      Test: `C10.9:`
      Plan: N27 "one that could not be sent goes with the next answer, or when the page is opened or looked at again."
- [ ] C10.10 **new** — No answer, 403, 429, 500, a 200 whose body is `null` or `{}`, each for a fetch and for
      a write, and a fetched `[{}]`, give `unsent`; a copy of version 3 gives `newer` and one that cannot be read `unreadable`,
      both with no write. `exchange` never rejects, and the progress handed in, frozen in the test, is
      unchanged. Red today: no `exchange`.
      Test: `C10.10:`
      Plan: N29 "when it is slow, paused or gone"; P18 "progress is never dropped silently"
- [ ] C10.11 **new** — `takeIn(state, words, save)` merges the words into the state's progress, calls `save`
      once with it and gives the state with it and nothing else changed: on a card, the cards, the place, the
      side and the counts are the same, the device's settings and pairs stay, and the next answer moves
      the box that came in. When nothing changes it gives the state back and never calls `save`; when
      `save` answers `false` or throws, and for progress that cannot be read, it gives the state back. Red
      today: no `takeIn`.
      Test: `C10.11:`
      Plan: N28 "merges what it holds and replaces nothing"; P04 "a press is a call of a rule"
- [ ] C10.12 **new** — `todayView` with `data.login` `out` shows what its row of "Today, exactly" says: a
      `form` with `data-to="signIn"`, an `input` of type `email` named `email` with `autocomplete="username"` that
      holds the given address, an `input` of type `password` named `password` with
      `autocomplete="current-password"` and no value, and a submit button `Sign in` with no `data-to`, so that `tap` leaves it alone; each message, escaped,
      when there is one. With `in` it shows the address, escaped, the line, and a button `Sign out`
      (`data-to="signOut"`), and no form. With progress that cannot be read it shows neither. Red today:
      Today has no form.
      Test: `C10.12:`
      Plan: N26 "sign in and sign out on the Today screen, which also says whether everything has been sent"
- [ ] C10.13 **new** — Today says `Your progress is only on this phone.` only when `data.login` is `null` or
      not given and the progress has a word; it has the button `Download my progress`
      (`data-to="saveBackup"`) whenever the progress has a word, with `null`, `out` and `in` alike. With no
      word, or progress that cannot be read, it has neither. Red today: the sentence stands there with `in`.
      Test: `C10.13:`
      Replaces: C08.18 — was: the sentence stands beside the button whenever the progress has a word
      Plan: N16 "A button on the Today screen downloads the progress as one file."; N26 "says whether everything has been sent"
- [ ] C10.14 **new** — On the faked page at `https://woordjes.yusup.dev`, with one word on the device and
      another in the row, sending the form prevents the browser's own sending, signs in, and ends with both
      words in the storage and in the row, Today counting both and saying `Everything has been sent.`;
      `woordjes-login` holds the four fields of "On the device", and no value of the storage holds the
      password. A 400 and a 500 each show their message, keep the address in the field, store no login and
      leave the progress as it was. Two sendings before the answer ask for one sign-in. With text in a
      login field, coming back to the page does not write it again, nor, on a device with no word, does the
      offer's arrival. Red today:
      the page has no form.
      Test: `C10.14:`
      Plan: N28 "The first sign-in on a device merges what it holds and replaces nothing."; N26 "sign in and sign out on the Today screen"
- [ ] C10.15 **new** — Signed in, a press of `knew` has the answer in the storage when the write is asked
      for. With a `fetch` to Supabase that never answers, the page opens, the next card comes at once and
      the session runs to its end. With one that fails, Today says `Not everything has been sent. …`, also
      after the page is opened again without a connection; the next answer, with the connection back, sends both words, and
      Today says `Everything has been sent.` Two answers given while a write is out lead to one more
      write, holding both, and between the two writes Today says `Not everything has been sent. …`. Opened
      without a connection and with `sent` true, Today says `Everything has been sent.` With a storage that refuses `woordjes-login` alone, the next card
      still comes. Red today: nothing is sent.
      Test: `C10.15:`
      Plan: N27 "one that could not be sent goes with the next answer, or when the page is opened or looked at again."; N29 "The page never waits for Supabase"; P20 "A press is saved before the next card is shown."
- [ ] C10.16 **new** — Signed in, opening the page and coming back to it (`visibilitychange`, visible) each
      fetch the row: a word answered on another device is in the storage and in Today's boxes after it.
      Coming back on a card leaves the page's text as it was, and the answer to that card after it keeps the
      word that came in. Coming back while a write is out is followed by a fetch when it is done. Red today:
      nothing is fetched.
      Test: `C10.16:`
      Plan: N27 "when the page is opened or looked at again"; P19 "the day's cards one at a time"
- [ ] C10.17 **new** — `Sign out` takes `woordjes-login` out of the storage at once, also when the request
      fails or never answers, asks for the sign-out with `scope=local`, shows the form, and leaves the
      progress as it was. A
      result `ended` does the same with its message and asks for no sign-out. Red today: no `Sign out`.
      Test: `C10.17:`
      Plan: N26 "sign in and sign out on the Today screen"
- [ ] C10.18 **new** — At `https://yusuprozimemet.github.io`, and with no `location`, a storage that holds a
      `woordjes-login` leads to no request to another host, Today shows no form and no `Signed in as`, and the
      value stays as it was. At `https://woordjes.yusup.dev` the same storage shows `Signed in as` and fetches.
      Red today: `Signed in as` is nowhere.
      Test: `C10.18:`
      Plan: N32 "The login is used only at `https://woordjes.yusup.dev/`"
- [ ] C10.19 **new** — In the copy `node scripts/site.js <folder>` makes, every path `index.html` names, every
      `import` of `app/` and every `fetch(` of `main.js` is a relative path to a file that is there, except one
      `fetch(request.url`, which must be there once; and every URL the request functions of `app/sync.js`
      build starts with the address of `app/supabase.js`. Red today: `main.js` has no `fetch(request.url`.
      Test: `C10.19:`
      Replaces: C01.15 — was: every `fetch(` of `main.js` names a file of the site
      Plan: P09 "The files in the repository are the files the phone loads."; P10 "one workflow publishes both"
- [ ] C10.20 **new** — With the test's timer in place of `setTimeout`, signed in with `sent` `false`, and an
      opening whose `fetch` to Supabase never answers but rejects when it is broken off, as a browser's does: an
      answer given before the 20 seconds asks for nothing; at 20 seconds it is sent without another press,
      and Today, opened after the session, says `Everything has been sent.` With no answer given and no
      connection, Today still says `Not everything has been sent. …` after them. The same with an answer
      whose body never comes. Red today: nothing is sent.
      Test: `C10.20:`
      Plan: N29 "when it is slow, paused or gone"
- [ ] C10.21 **new** — A press while a refresh is out leaves `woordjes-login` with the new tokens and `sent`
      `false`, and the next exchange uses them. With the login taken out of the storage by another page while
      an exchange is out, nothing puts it back. With another refresh token put there meanwhile, an `ended` leaves
      it, and an answer that waited is sent with it. With a new word saved by another page while an exchange
      is out that also brings a word in, `sent` stays `false`. Red today: `main.js` refreshes nothing.
      Test: `C10.21:`
      Plan: N26 "says whether everything has been sent"; N27 "one that could not be sent goes with the next answer, or when the page is opened or looked at again."
- [ ] C10.22 **new** — An exchange held back at `Sign out`, whose answer comes after it, and one whose answer comes
      after a second sign-in, change neither the storage nor Today, and the second sign-in's exchange is asked
      for before that answer. After a sign-out, a sign-in fetches first: a second account, whose row has the
      `rev` the first one's had, keeps every word it held. Red today: there is no `Sign out`.
      Test: `C10.22:`
      Plan: N28 "The first sign-in on a device merges what it holds and replaces nothing."; N26 "sign in and sign out on the Today screen"

## Verify
```bash
npm test
node app/check-words.js words/words.csv
for i in 1 $(seq 3 22); do grep -rq "C10\.$i:" tests || { echo "no test is titled C10.$i:"; exit 1; }; done
```

By hand (the maintainer), after the close. The rest of Phase 4's "Done when" is here:

1. Sign in on the phone and on the computer, at `https://woordjes.yusup.dev/`. Both say `Everything has
   been sent.` and show the same counts.
2. With the phone's connection off, answer some words there; on the computer, others. With the connection
   back, look at both pages again, the phone's first, then the computer's, then the phone's: the counts are the same.
3. Answer one word on both, the computer last: both Words screens show the computer's box and day.
4. While the table holds the progress (step 1), with the publishable key and no login, a read shows no
   row and a write changes none. In Git Bash, with the address and key of `app/supabase.js`:
   ```
   curl -s -w ' %{http_code}\n' "$ADDRESS/rest/v1/progress?select=rev" -H "apikey: $KEY"
   curl -s -w ' %{http_code}\n' -X PATCH "$ADDRESS/rest/v1/progress?rev=gt.0" -H "apikey: $KEY" -H "Content-Type: application/json" -d '{"rev":999}'
   curl -s -w ' %{http_code}\n' -X POST "$ADDRESS/rest/v1/progress" -H "apikey: $KEY" -H "Content-Type: application/json" -d '{"rev":1,"copy":{}}'
   ```
   Each is expected to say `permission denied for table progress` with 401. After them, `rev` in Supabase's
   table editor is not 999, and there is one row.
5. In Supabase, new sign-ups are off.
6. Leave a signed-in page alone for over an hour, then answer a word: Today says `Everything has been sent.`

## Notes
- **Decided here,** where `plan.md` leaves it open: one row for each account and not one for each word; `rev`;
  the names; the sentences on Today; the 20 seconds; three writes. One row costs a whole copy for each
  answer, about 71 kB with all 636 words started (counted on
  today's word file), and only one way each time (`known`). One row for each
  word would need the merge rule in SQL.
- **The SQL lands with this spec,** in the spec-change PR: `plan.md` has the maintainer run it before the
  first track, and Track A needs the address and key. Track 0's test holds the file to this text. What the
  database really does is step 4 by hand.
- **`plan.md` says "before its first track"**; here Track 0, which needs no project, may come before it.
- **Tests of replaced criteria** get the new ID in place. Recorded breaks that find a test by its old ID are
  then dead, and are pinned with `break.py --retire`:
  - Track B: C08.18's two in `day-08.json`.
  - Track C: the five that run `C01.15:` by name, one each in `day-03.json`, `day-04.json`, `day-05.json`,
    `day-07.json` and `day-08.json` (`offer-view.js imports by an absolute path`). C03.10, C04.15, C05.13,
    C06.12 and C07.12 name C01.15's test and stay in force: Track C records the same five breaks again
    against `C10.19:`. The second `C01.15:` test (no folder named) keeps its title.
- **The test of C09.5 has no `location`,** and Node has none, so `main.js` reads `globalThis.location?.origin`.
- **A fresh `main.js` for each test:** a module runs once, so a test that opens the page again imports it with
  another query (`../app/main.js?again`). `sync.js` and the rest keep no state of their own.
- **Answering a word twice in a day.** A card of an open session may be answered on the other device
  meanwhile. It stays in the session, and its answer moves the box that came in one further. Nothing
  is lost, so it is a known limit.
- **`Remove it and start again` while signed in** brings back the copy's words at the next exchange. That is
  the merge as `plan.md` has it: the copy is not emptied from the page.
- **Signing in with another account** would merge this device's words into that account's row. There is one.
- **Two pages open in one browser** write over each other's saved progress, as before this Day, but no answer
  that was sent is lost: the next exchange brings it back. Today's line may be wrong in one of them for a while: `sent`
  is one value for both. Both may use
  one refresh token, and a refresh whose answer is lost leaves a used one: Supabase may then end the login,
  which asks for a new sign-in and loses no progress.
- **A storage that saves an answer but refuses `sent`** leaves `true` there, and Today may say `Everything has
  been sent.` until an exchange gives `sent`. A known limit: a storage that refuses that will often refuse the
  answer too, and then the card stays.
- **`Sign out` after an hour without an exchange** sends an access token that has expired, and Supabase may
  refuse it. The device no longer holds the login, but its refresh token is then not ended at Supabase. A
  known limit.
- **If the page closes between an answer's save and `sent` becoming `false`,** Today may say
  `Everything has been sent.` until the exchange that starts at the next opening.
- **What else can read the login** (`plan.md`, "Unverified"): the dashboard, at the same address. What is
  stored, and for how long, is under "On the device". The dashboard's own scripts read no `localStorage`
  key of the app's, which nothing holds.
- **`sw.js` needs no change:** it answers only for files of its list and leaves any other request alone.
- **Hand-offs taken:** H09.1 (step 2 of "One exchange"), H09.2 (C10.19), H09.3 (C10.13, and `rev`).
- **Hand-off** H10.1 → the maintainer: what a paused project answers has not been seen (`plan.md`,
  "Unverified"). Whatever it is, C10.10 makes it `unsent`; the project is resumed in Supabase's dashboard.
- **Assumed** — the sign-in, refresh and sign-out requests, their fields, and 400 for a wrong password or a used
  refresh token: read in Supabase Auth's API reference (`github.com/supabase/auth`) on 2026-12-28 | run the
  same date by the maintainer, signed in, with a script of the main session's (not kept): each answered as the
  table says, a wrong password 400 (`invalid_credentials`), a refresh token two refreshes old 400
  after 15 seconds (`refresh_token_already_used`), and the refresh token of a login signed out 400 (`refresh_token_not_found`).
  A token used once has not been tried again; whatever it answers, C10.9 and C10.10 cover it.
- **Assumed** — a publishable key goes in `apikey` and never as a Bearer; an expired access token answers 401;
  without a grant the answer is `permission denied` with 401: read in Supabase's guides on 2026-12-28 | run the
  same date, on the empty table: step 4's three commands each said `permission denied for table progress` with
  401, and a Bearer that is no token got 401 (`PGRST301`). An expired token has not been tried | not run yet: the
  maintainer started it on 2026-12-28, with a script of the main session's that waits until the token has
  expired, and decided the same evening that Track D starts before its answer (#141). So Track D does not wait
  for it, and no step reports it as done until the answer is written here. If the answer is not 401, a
  spec-change PR corrects this Day and what was built on it.
- **Assumed** — a `PATCH` whose filter matches no row answers 200 with `[]`, a second first write answers 409, of
  two `PATCH`es at one `rev` only one matches: from memory, not found in the guides | run in the
  same script: 200 `[]`, 409 (`23505`), and one of two in each of 20 rounds.
- **Assumed** — a browser at `https://woordjes.yusup.dev` may send these headers and `PATCH` (CORS) | run on
  2026-12-28 against the project, as `OPTIONS` requests from that origin: 200 for `PATCH` on the table's path
  (`apikey`, `authorization`, `content-type`, `prefer`) and for `POST` on the sign-in's (`apikey`,
  `content-type`), any origin allowed. Not yet seen from a browser.
- **Spec written and audited** on 2026-12-28. The spec-auditor made 14 findings, and 10 more in three rechecks of the fixes.
- **Defect** D10.1 — found: auditor · at: audit · cause: spec · made: Day 10 · catchable: auditor ·
  `known` outlived a sign-out, so the next account's copy could be overwritten.
- **Defect** D10.2 — found: auditor · at: audit · cause: spec · made: Day 10 · catchable: auditor ·
  an exchange still running at `Sign out` had only half its effects ruled out.
- **Defect** D10.3 — found: auditor · at: audit · cause: spec · made: Day 10 · catchable: auditor ·
  `sent` had two rules that disagreed, one wrong for an answer given during a write.
- **Defect** D10.4 — found: auditor · at: audit · cause: spec · made: Day 10 · catchable: auditor ·
  nothing said who owns the saved login's four fields, so a press could undo a refresh.
- **Defect** D10.5 — found: auditor · at: audit · cause: spec · made: Day 10 · catchable: auditor ·
  the 20-second limit was in no criterion.
- **Defect** D10.6 — found: auditor · at: audit · cause: spec · made: Day 10 · catchable: auditor ·
  two conclusions about Supabase went further than the recorded answers.
- **Defect** D10.7 — found: auditor · at: audit · cause: spec · made: Day 10 · catchable: auditor ·
  nothing said who drops `known` when the page is looked at again.
- **Defect** D10.8 — found: auditor · at: audit · cause: spec · made: Day 10 · catchable: auditor ·
  one track would pass 400 changed lines, and only Track A had a split.
- **Defect** D10.9 — found: auditor · at: audit · cause: spec · made: Day 10 · catchable: auditor ·
  the names that the tracks share were missing.
- **Defect** D10.10 — found: auditor · at: audit · cause: spec · made: Day 10 · catchable: auditor ·
  "nothing redraws Today" also covers the offer, which no criterion tested.
- **Defect** D10.11 — found: auditor · at: audit · cause: spec · made: Day 10 · catchable: auditor ·
  In scope left out the page's styles.
- **Defect** D10.12 — found: auditor · at: audit · cause: spec · made: Day 10 · catchable: auditor ·
  the sign-out sends an access token that may have expired, and the Notes did not say so.
- **Defect** D10.13 — found: auditor · at: audit · cause: spec · made: Day 10 · catchable: auditor ·
  C10.1's break reached only the storage half.
- **Defect** D10.14 — found: auditor · at: audit · cause: spec · made: Day 10 · catchable: auditor ·
  some inputs of the login and the copy had no stated result.
- **Defect** D10.15 — found: auditor · at: recheck · cause: spec · made: Day 10 · catchable: auditor ·
  C10.20 contradicted the rules it tests.
- **Defect** D10.16 — found: auditor · at: recheck · cause: spec · made: Day 10 · catchable: auditor ·
  two pages in one browser could leave an answer behind when one renews the login.
- **Defect** D10.17 — found: auditor · at: recheck · cause: spec · made: Day 10 · catchable: auditor ·
  a storage that refuses to write the login had a result only for the sign-in.
- **Defect** D10.18 — found: auditor · at: recheck · cause: spec · made: Day 10 · catchable: auditor ·
  the offer half of C10.14 needs a setup of its own, and the spec did not say so.
- **Defect** D10.19 — found: auditor · at: recheck · cause: spec · made: Day 10 · catchable: auditor ·
  "or last gave to `keep`" could be read two ways.
- **Defect** D10.20 — found: auditor · at: recheck · cause: spec · made: Day 10 · catchable: auditor ·
  `newer` and `unreadable` were not forgotten at `Sign out`.
- **Defect** D10.21 — found: auditor · at: recheck · cause: spec · made: Day 10 · catchable: auditor ·
  the second read of the saved progress had no stated order, and a missing word no stated result.
- **Defect** D10.22 — found: auditor · at: recheck · cause: spec · made: Day 10 · catchable: auditor ·
  a storage that refuses `sent` leaves `true` there, and the Notes did not say so.
- **Defect** D10.23 — found: auditor · at: recheck · cause: spec · made: Day 10 · catchable: auditor ·
  what waited for a dropped exchange could be read as starting a second one beside the one running.
- **Defect** D10.24 — found: auditor · at: recheck · cause: spec · made: Day 10 · catchable: auditor ·
  the Note on a storage that refuses `sent` said the wrong line ends sooner than it does.
