// Today with data.login (the spec's C10.12): the sign-in form when signed out, the address, the line
// and Sign out when signed in, each message escaped. Each test loads its modules inside itself, so
// that a missing form fails by an assertion and not by an import error (as tests/offer-view.test.js
// does).
import assert from "node:assert/strict";
import { test } from "node:test";

const DAY = "2027-01-10";
const SENTENCE = "Sign in to have the same progress on your phone and your computer.";
const MESSAGES = [
  "The e-mail address or the password is not right.",
  "Signing in did not work. Try again later.",
  "Your login has ended. Sign in again.",
];
const LINES = [
  "Everything has been sent.",
  "Not everything has been sent. It goes with your next answer, or when you open this page again.",
  "The copy was saved by a newer version of the page. Close the page and open it again.",
  "The copy cannot be read, so nothing is sent over it.",
];
const FORM = /<form[^>]*data-to="signIn"/;

function word(dutch, english) {
  return { dutch, english, example: "", category: "Noun", topic: "Wonen", grammar: "", notes: "" };
}

const data = {
  words: [word("huis", "house"), word("boot", "boat")],
  groups: [{ name: "Wonen", words: ["huis", "boot"] }],
  links: [],
};

function todayState(progress) {
  return { screen: "today", topic: "", message: "", progress };
}

// The progress with huis started (a word is held) or with none.
function held() {
  return {
    version: 2,
    words: { huis: { box: 1, due: DAY, misses: 0, started: DAY } },
    pairs: {},
    settings: { newPerDay: 8, front: "English" },
  };
}

// The tags of one kind in the page, each a whole tag, so that a test reads its attributes by name.
function tagsOf(html, name) {
  return (html.match(/<[a-z]+[^>]*>/g) ?? []).filter((tag) => tag.startsWith(`<${name}`));
}

// Not a test of its own: with progress that cannot be read, Today has no login (the C08.19 rule holds
// on main already, since todayView returns unreadableView first). Checked at the end of tests 1 and 3.
async function noLoginWhenUnreadable(login) {
  const { todayView } = await import("../app/views.js");
  const { firstState } = await import("../app/progress.js");
  for (const text of ["not json", '{"version":4}']) {
    const html = todayView(firstState(text), { ...data, login }, DAY);
    assert.ok(!html.includes("<form"), `${login.state} with ${text} has a form`);
    assert.ok(!html.includes("Signed in as"), `${login.state} with ${text} says Signed in as`);
    assert.ok(!html.includes('data-to="signOut"'), `${login.state} with ${text} has Sign out`);
  }
}

test("C10.12: with out, Today has the sentence, the message and a form whose button tap leaves alone", async () => {
  const { todayView } = await import("../app/views.js");
  const { firstState } = await import("../app/progress.js");
  const login = { state: "out", email: 'a"<b>&@x.nl', message: null };
  for (const [label, state] of [
    ["with a word", todayState(held())],
    ["with no word", todayState(firstState(null).progress)],
  ]) {
    const html = todayView(state, { ...data, login }, DAY);
    assert.match(html, FORM, `${label}: Today has no form with data-to="signIn"`);
    assert.ok(html.includes(SENTENCE), `${label}: no sentence to sign in`);

    const emails = tagsOf(html, "input").filter((tag) => tag.includes('type="email"'));
    assert.equal(emails.length, 1, `${label}: the e-mail inputs are not one`);
    assert.ok(emails[0].includes('name="email"'), `${label}: the e-mail input has no name`);
    assert.ok(
      emails[0].includes('autocomplete="username"'),
      `${label}: the e-mail input has no autocomplete`,
    );
    assert.ok(
      emails[0].includes('value="a&quot;&lt;b&gt;&amp;@x.nl"'),
      `${label}: the e-mail input does not hold the escaped address`,
    );

    const passwords = tagsOf(html, "input").filter((tag) => tag.includes('type="password"'));
    assert.equal(passwords.length, 1, `${label}: the password inputs are not one`);
    assert.ok(passwords[0].includes('name="password"'), `${label}: the password input has no name`);
    assert.ok(
      passwords[0].includes('autocomplete="current-password"'),
      `${label}: the password input has no autocomplete`,
    );
    assert.ok(!passwords[0].includes("value="), `${label}: the password input has a value`);

    const submits = (html.match(/<button[^>]*>[^<]*<\/button>/g) ?? []).filter((tag) =>
      tag.includes('type="submit"'),
    );
    assert.equal(submits.length, 1, `${label}: the submit buttons are not one`);
    assert.ok(
      submits[0].endsWith(">Sign in</button>"),
      `${label}: the submit button is not Sign in`,
    );
    assert.ok(!submits[0].includes("data-to"), `${label}: the submit button has a data-to`);

    assert.ok(!html.includes("Signed in as"), `${label}: Today says Signed in as`);
    assert.ok(!html.includes('data-to="signOut"'), `${label}: Today has Sign out`);
  }
  await noLoginWhenUnreadable(login);
});

test("C10.12: each message shows escaped with out", async () => {
  const { todayView } = await import("../app/views.js");
  for (const message of [...MESSAGES, '<i>&"']) {
    const html = todayView(
      todayState(held()),
      { ...data, login: { state: "out", email: "", message } },
      DAY,
    );
    const shown = message === '<i>&"' ? "&lt;i&gt;&amp;&quot;" : message;
    assert.ok(html.includes(shown), `the message ${shown} is not shown`);
    assert.ok(!html.includes("<i>"), `the message ${message} is not escaped`);
  }
  for (const message of [null, ""]) {
    const html = todayView(
      todayState(held()),
      { ...data, login: { state: "out", email: "", message } },
      DAY,
    );
    for (const shown of MESSAGES) {
      assert.ok(!html.includes(shown), `message ${JSON.stringify(message)} shows ${shown}`);
    }
  }
});

test("C10.12: with in, Today has the address, the line and Sign out, and no form", async () => {
  const { todayView } = await import("../app/views.js");
  for (const line of LINES) {
    const login = { state: "in", email: "a<b@x.nl", line };
    const html = todayView(todayState(held()), { ...data, login }, DAY);
    assert.ok(html.includes("Signed in as a&lt;b@x.nl"), "with in Today has no Signed in as");
    assert.ok(html.includes(line), `with in Today has no line: ${line}`);
    const signOut = (html.match(/<button[^>]*>[^<]*<\/button>/g) ?? []).filter((tag) =>
      tag.includes('data-to="signOut"'),
    );
    assert.equal(signOut.length, 1, "with in the Sign out buttons are not one");
    assert.ok(signOut[0].endsWith(">Sign out</button>"), "the Sign out button is not Sign out");
    assert.ok(!html.includes("<form"), "with in Today has a form");
    assert.ok(!html.includes('type="password"'), "with in Today has a password field");
  }
  await noLoginWhenUnreadable({ state: "in", email: "a<b@x.nl", line: LINES[0] });
});
