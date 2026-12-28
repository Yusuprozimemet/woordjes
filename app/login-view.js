// What Today draws for the login: the sign-in form when no one is signed in, and the address, the
// line and Sign out when someone is. Pure: it reads no clock and no storage, and the page writes what
// this returns. The sentence for progress that is only on this phone, and the download, stay in views.js.

// The text escaped so that it cannot open a tag or end an attribute: & first, so that the escapes of
// the others are not escaped again.
function escape(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// The login section of Today. A missing address is empty, and a missing or empty message is no message.
export function loginView(login) {
  const email = escape(login.email ?? "");
  if (login.state === "in") {
    return `<section class="login"><p class="signed-in">Signed in as ${email}</p><p class="sent">${escape(login.line)}</p><button class="sign-out" data-to="signOut">Sign out</button></section>`;
  }
  const message = login.message ? `<p class="login-message">${escape(login.message)}</p>` : "";
  return `<section class="login"><p class="login">Sign in to have the same progress on your phone and your computer.</p>${message}<form data-to="signIn"><label>E-mail <input type="email" name="email" autocomplete="username" value="${email}"></label><label>Password <input type="password" name="password" autocomplete="current-password"></label><button type="submit" class="sign-in wide">Sign in</button></form></section>`;
}

// The data of Today's login section: none away from home, the form with its address and message when no
// login is saved, and the saved address with its line when one is.
export function loginSection(home, saved, form, result) {
  if (!home) return null;
  if (saved === null) return { state: "out", email: form.email, message: form.message };
  return { state: "in", email: saved.email, line: sentLine(saved.sent, result) };
}

// The line under the address in Today: what became of the last answer. A copy that a newer version
// saved, or that cannot be read, says so first; otherwise the answer is sent or it is not yet.
export function sentLine(sent, result) {
  if (result === "newer") {
    return "The copy was saved by a newer version of the page. Close the page and open it again.";
  }
  if (result === "unreadable") return "The copy cannot be read, so nothing is sent over it.";
  if (sent === true) return "Everything has been sent.";
  return "Not everything has been sent. It goes with your next answer, or when you open this page again.";
}
