// The service worker: keeps the page's files on the phone, so the page opens without a connection.
// `scripts/site.js` writes the version and the list of files into the copy it publishes, in the two
// lines below. The repository's own copy has an empty list and answers nothing, so the page is
// never served from a stale copy of the source. Only the caches named with the prefix are deleted:
// every page at the same address shares the caches, the dashboard too, and another's must stay.
const VERSION = "dev";
const FILES = [];

const PREFIX = "woordjes-";
const CACHE = PREFIX + VERSION;
const SCOPE = new URL("./", self.location).href;
const URLS = FILES.map((file) => new URL(file, self.location).href);
const KEYS = new Set(URLS);

self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all(URLS.map((url) => fetch(url, { cache: "reload" })))
      .then((answers) => {
        // Every answer must be in before the cache is opened, so a failed install leaves no
        // half-filled cache behind.
        for (const answer of answers) if (!answer.ok) throw new Error("a file did not load");
        return caches
          .open(CACHE)
          .then((cache) => Promise.all(URLS.map((url, i) => cache.put(url, answers[i]))));
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith(PREFIX) && name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const key = request.url === SCOPE ? new URL("index.html", SCOPE).href : request.url;
  if (!KEYS.has(key)) return;
  event.respondWith(
    caches
      .open(CACHE)
      .then((cache) => cache.match(key))
      .then((kept) => kept ?? fetch(request)),
  );
});
