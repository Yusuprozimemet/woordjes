// The table's rules (the spec's "The table", C10.3): the file the maintainer runs is the spec's SQL,
// statement by statement, with its comments and white space left out. A change to one of the rules
// (row level security, the grants, the policy) changes a statement here and fails this test.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
