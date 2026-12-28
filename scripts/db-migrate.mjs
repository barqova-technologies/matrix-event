#!/usr/bin/env node

import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { neon } from "@neondatabase/serverless";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function loadEnv(file) {
  const path = resolve(root, file);
  if (!existsSync(path)) return;

  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/i);
    if (!match) continue;

    const [, key, raw] = match;
    if (process.env[key]) continue;

    process.env[key] = raw
      .trim()
      .replace(/^["'](.*)["']$/s, "$1");
  }
}

loadEnv(".env.local");
loadEnv(".env");

const connectionString =
  process.env.DATABASE_URL ??
  process.env.POSTGRES_URL ??
  process.env.DATABASE_URL_UNPOOLED;

if (!connectionString) {
  console.error(
    [
      "",
      "  No DATABASE_URL found.",
      "",
      "  1. Create the database: Vercel -> Storage -> Neon -> Free plan.",
      "  2. Copy the pooled connection string.",
      "  3. Put it in .env.local as:",
      "",
      '     DATABASE_URL="postgresql://...neon.tech/neondb?sslmode=require"',
      "",
    ].join("\n"),
  );
  process.exit(1);
}

function splitStatements(sqlText) {
  return sqlText
    .split(/\r?\n/)
    .filter((line) => !/^\s*--/.test(line))
    .join("\n")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);
}

function label(statement) {
  const normalised = statement.replace(/\s+/g, " ");
  const named = normalised.match(
    /^(create table(?: if not exists)?|create(?: unique)? index(?: if not exists)?|alter table)\s+([^\s(]+)/i,
  );
  return named ? `${named[1].toLowerCase()} ${named[2]}` : normalised.slice(0, 60);
}

const sql = neon(connectionString);
const host = new URL(connectionString).host;
const statements = splitStatements(readFileSync(resolve(root, "db/schema.sql"), "utf8"));

console.log(`\n  Applying db/schema.sql to ${host}\n`);

let failed = 0;
for (const statement of statements) {
  try {
    await sql.query(statement);
    console.log(`  ok    ${label(statement)}`);
  } catch (error) {
    failed += 1;
    console.error(`  FAIL  ${label(statement)}`);
    console.error(`        ${error.message}`);
  }
}

if (failed > 0) {
  console.error(`\n  ${failed} statement(s) failed.\n`);
  process.exit(1);
}

const columns = await sql.query(
  `select column_name, data_type
     from information_schema.columns
    where table_name = 'bookings'
    order by ordinal_position`,
);

if (columns.length === 0) {
  console.error("\n  Schema applied but table 'bookings' is missing.\n");
  process.exit(1);
}

const [{ count }] = await sql.query(`select count(*)::int as count from bookings`);

console.log(`\n  bookings: ${columns.length} columns, ${count} row(s)`);
console.log(`  ${columns.map((c) => c.column_name).join(", ")}\n`);
console.log("  Database ready.\n");
