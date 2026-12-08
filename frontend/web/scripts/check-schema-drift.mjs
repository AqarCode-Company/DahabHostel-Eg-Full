#!/usr/bin/env node
// Compares the canonical SQL schema with the Drizzle model and reports drift.
//
// The SQL file is the source of truth (see docs/database-schema.md); Drizzle is the
// typed mirror the web app imports. When the two disagree the model describes a
// database that does not exist, and the app fails at runtime instead of at build time.
//
// Usage: node scripts/check-schema-drift.mjs

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sqlPath = join(here, "..", "supabase", "complete-setup.sql");
const drizzlePath = join(here, "..", "drizzle", "schema.ts");

const sql = readFileSync(sqlPath, "utf8");
const ts = readFileSync(drizzlePath, "utf8");

const SKIP = ["constraint", "primary", "unique", "foreign", "check", "exclude"];

/** Column names in one create-table body. */
function sqlColumns(body) {
  const flattened = body
    .replace(/--[^\n]*/g, " ")       // line comments
    .replace(/\([^()]*\)/g, " ")     // type arguments such as numeric(10,2)
    .replace(/\s+/g, " ");
  const columns = [];
  for (const part of flattened.split(",")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [first, second] = trimmed.split(" ");
    if (!first || !second) continue;
    if (SKIP.includes(first.toLowerCase())) continue;
    if (!/^"?[a-z_][a-z0-9_]*"?$/i.test(first)) continue;
    columns.push(first.replace(/"/g, ""));
  }
  return columns;
}

function sqlTables(text) {
  const tables = new Map();
  const tablePattern = /create table if not exists public\.(\w+)\s*\(([\s\S]*?)\n\);/gi;
  let match;
  while ((match = tablePattern.exec(text)) !== null) {
    tables.set(match[1], sqlColumns(match[2]));
  }
  return tables;
}

function drizzleTables(text) {
  const tables = new Map();
  const tablePattern = /pgTable\(\s*"(\w+)"\s*,\s*\{([\s\S]*?)\n\}\)/g;
  let match;
  while ((match = tablePattern.exec(text)) !== null) {
    const columns = [...match[2].matchAll(/\w+:\s*\w+\("(\w+)"/g)].map((m) => m[1]);
    tables.set(match[1], columns);
  }
  return tables;
}

const fromSql = sqlTables(sql);
const fromDrizzle = drizzleTables(ts);
const problems = [];

for (const [table, columns] of fromSql) {
  if (!fromDrizzle.has(table)) {
    problems.push(`table ${table}: in complete-setup.sql, missing from drizzle/schema.ts`);
    continue;
  }
  const drizzleColumns = fromDrizzle.get(table);
  for (const column of columns) {
    if (!drizzleColumns.includes(column)) {
      problems.push(`${table}.${column}: in complete-setup.sql, missing from drizzle/schema.ts`);
    }
  }
  for (const column of drizzleColumns) {
    if (!columns.includes(column)) {
      problems.push(`${table}.${column}: in drizzle/schema.ts, missing from complete-setup.sql`);
    }
  }
}

for (const table of fromDrizzle.keys()) {
  if (!fromSql.has(table)) {
    problems.push(`table ${table}: in drizzle/schema.ts, missing from complete-setup.sql`);
  }
}

if (problems.length === 0) {
  console.log(`No drift: ${fromSql.size} tables agree between complete-setup.sql and drizzle/schema.ts.`);
  process.exit(0);
}

console.error(`Schema drift found (${problems.length}):`);
for (const problem of problems) console.error(`  - ${problem}`);
process.exit(1);
