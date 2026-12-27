// Each screen of the page as text (plan: each screen as text, from the state). Pure: the page
// writes what these return, and nothing here reads the page, the clock or the storage.

// The counts line, shown when the sheets have no problem.
export function countsView({ words, groups, links }) {
  return `<p>${words} words, ${groups} groups, ${links} links</p>`;
}

// One problem, as text: the four characters that could open a tag are escaped, and & first so
// that the escapes of the others are not escaped again.
export function problemView(problem) {
  const escaped = problem
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
  return `<p class="problem">${escaped}</p>`;
}
