// A faked Supabase table for the exchange tests (the spec's Day 10, "The requests"). It answers the six
// requests the way the table does and keeps the requests it was asked, in order. It imports nothing
// from app/, so on a tree without the code a test that uses it fails by an assertion, not by an
// import error. The address and the key are written out here, as the table has them.
const ADDRESS = "https://swwnhnszqvpeswtuxiif.supabase.co";
const KEY = "sb_publishable_XxpwSQdWDXuNUwoJueewCg_3ns3jOHw";

const PATHS = {
  "POST /auth/v1/token?grant_type=password": "signIn",
  "POST /auth/v1/token?grant_type=refresh_token": "refresh",
  "POST /auth/v1/logout?scope=local": "signOut",
  "GET /rest/v1/progress?select=rev,copy": "fetch",
  "POST /rest/v1/progress": "firstWrite",
};

// The kind of a request, from its method and its address; undefined when it is of no known kind.
function kindOf(request) {
  if (!request.url.startsWith(ADDRESS)) return undefined;
  const path = request.url.slice(ADDRESS.length);
  const known = PATHS[`${request.method} ${path}`];
  if (known !== undefined) return known;
  if (request.method === "PATCH" && /^\/rest\/v1\/progress\?rev=eq\.\d+&select=rev$/.test(path)) {
    return "nextWrite";
  }
  return undefined;
}

// Takes the next pair of tokens: the table's access and refresh tokens, and the pair it answers with.
function nextPair(table) {
  const n = table.next;
  table.next += 1;
  table.access = `access-${n}`;
  table.refresh = `refresh-${n}`;
  return { status: 200, body: { access_token: table.access, refresh_token: table.refresh } };
}

// The table's own answer to a request of a known kind, for the requests the test does not answer.
function play(table, kind, request, { email, password }) {
  if (request.headers.apikey !== KEY) return { status: 401, body: {} };
  const body = request.body === undefined ? undefined : JSON.parse(request.body);
  if (kind === "signIn") {
    const right = body.email === email && body.password === password;
    return right ? nextPair(table) : { status: 400, body: {} };
  }
  if (kind === "refresh") {
    return body.refresh_token === table.refresh ? nextPair(table) : { status: 400, body: {} };
  }
  if (request.headers.Authorization !== `Bearer ${table.access}`) return { status: 401, body: {} };
  if (kind === "signOut") return { status: 204, body: null };
  if (kind === "fetch") {
    return { status: 200, body: table.row ? [structuredClone(table.row)] : [] };
  }
  if (kind === "firstWrite") {
    if (table.row) return { status: 409, body: {} };
    if (body.rev !== 1) return { status: 400, body: {} };
    table.row = { rev: 1, copy: body.copy };
    return { status: 201, body: null };
  }
  const n = Number(/rev=eq\.(\d+)/.exec(request.url)[1]);
  if (!table.row || table.row.rev !== n) return { status: 200, body: [] };
  if (body.rev !== n + 1) return { status: 400, body: {} };
  table.row = { rev: n + 1, copy: body.copy };
  return { status: 200, body: [{ rev: n + 1 }] };
}

// A table holding row (its rev and copy, or null), signed in with email and password, with the access
// and refresh tokens the device was given. answer, when given, is asked first about every request:
// a value other than undefined is the answer, null included.
export function fakeTable({
  row = null,
  email = "me@example.com",
  password = "secret",
  access = "access-1",
  refresh = "refresh-1",
  answer,
} = {}) {
  const table = { row, access, refresh, next: 2, asked: [], unknown: [] };
  table.ask = async (request) => {
    const kind = kindOf(request);
    if (kind === undefined) {
      table.unknown.push(request);
      throw new Error("a request of no known kind");
    }
    table.asked.push({ kind, request });
    if (answer !== undefined) {
      const given = await answer(kind, request, table);
      if (given !== undefined) return given;
    }
    return play(table, kind, request, { email, password });
  };
  return table;
}

// The kinds of the requests a table was asked, in order.
export function kinds(table) {
  return table.asked.map((a) => a.kind);
}
