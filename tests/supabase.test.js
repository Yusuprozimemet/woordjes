// The table's rules (the spec's "The table", C10.3): the file the maintainer runs is the spec's SQL,
// statement by statement, with its comments and white space left out. A change to one of the rules
// (row level security, the grants, the policy) changes a statement here and fails this test.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

test("C10.3: supabase/progress.sql is the SQL of the table and its rules, statement by statement", () => {
  const sql = readFileSync(new URL("../supabase/progress.sql", import.meta.url), "utf8");
  const statements = sql
    .replace(/--.*$/gm, "")
    .replace(/\s+/g, " ")
    .split(";")
    .map((s) => s.trim())
    .filter((s) => s !== "");
  const EXPECTED = [
    "create table public.progress ( account uuid primary key default auth.uid() references auth.users (id) on delete cascade, rev integer not null check (rev > 0), copy jsonb not null )",
    "alter table public.progress enable row level security",
    "revoke all on table public.progress from anon, authenticated",
    "grant select, insert, update on table public.progress to authenticated",
    'create policy "Each account has its own row" on public.progress for all to authenticated using ((select auth.uid()) = account) with check ((select auth.uid()) = account)',
  ];
  assert.deepEqual(statements, EXPECTED, "the file is the spec's SQL, statement by statement");
});

async function loadAddress() {
  if (!existsSync(new URL("../app/supabase.js", import.meta.url))) {
    assert.fail("app/supabase.js does not exist");
  }
  return import("../app/supabase.js");
}

test("C10.5: the address and the key are public, and no file of app/ or supabase/ holds a secret", async () => {
  const { ADDRESS, KEY } = await loadAddress();
  assert.equal(typeof ADDRESS, "string", "app/supabase.js gives no ADDRESS");
  assert.equal(typeof KEY, "string", "app/supabase.js gives no KEY");
  assert.match(ADDRESS, /^https:\/\/[a-z0-9]+\.supabase\.co$/, "the address is the project's");
  assert.ok(KEY.startsWith("sb_publishable_"), "the key is the publishable one");
  const found = [];
  for (const dir of ["app", "supabase"]) {
    for (const entry of readdirSync(new URL(`../${dir}/`, import.meta.url), {
      withFileTypes: true,
    })) {
      if (!entry.isFile()) continue;
      const text = readFileSync(new URL(`../${dir}/${entry.name}`, import.meta.url), "utf8");
      for (const token of ["sb_secret_", "service_role", "eyJ"]) {
        if (text.includes(token)) found.push(`${dir}/${entry.name}: ${token}`);
      }
    }
  }
  assert.deepEqual(found.sort(), [], "no secret is in app/ or supabase/");
});
