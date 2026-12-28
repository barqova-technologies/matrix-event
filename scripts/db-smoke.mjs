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
    process.env[key] = raw.trim().replace(/^["'](.*)["']$/s, "$1");
  }
}

loadEnv(".env.local");
loadEnv(".env");

const connectionString =
  process.env.DATABASE_URL ??
  process.env.POSTGRES_URL ??
  process.env.DATABASE_URL_UNPOOLED;

if (!connectionString) {
  console.error("\n  No DATABASE_URL found. Run npm run db:migrate first.\n");
  process.exit(1);
}

const sql = neon(connectionString);
const SLUG = "__smoke__";
const CODE = "TST-SMOKE1";
const MOBILE = "9000000000";

let passed = 0;
let failed = 0;

function check(name, ok, detail = "") {
  if (ok) {
    passed += 1;
    console.log(`  ok    ${name}`);
  } else {
    failed += 1;
    console.error(`  FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

async function cleanup() {
  await sql.query(`delete from bookings where event_slug = $1`, [SLUG]);
}

console.log("\n  Smoke-testing the bookings schema\n");

try {
  await cleanup();

  const inserted = await sql.query(
    `insert into bookings
       (code, event_slug, tier, quantity, promo_code, full_name, mobile, email, organisation)
     values ($1, $2, 'baithak', 4, 'ISHQBAITHAK50', 'Smoke Test', $3, 'smoke@example.com', null)
     returning id, code, quantity, checked_in_count, status`,
    [CODE, SLUG, MOBILE],
  );
  check("insert a booking", inserted.length === 1);
  check(
    "defaults applied (confirmed, 0 admitted)",
    inserted[0]?.status === "confirmed" && inserted[0]?.checked_in_count === 0,
  );

  let duplicateBlocked = false;
  try {
    await sql.query(
      `insert into bookings
         (code, event_slug, tier, quantity, promo_code, full_name, mobile, email)
       values ($1, $2, 'baithak', 1, 'ISHQBAITHAK50', 'Smoke Test', $3, 'smoke@example.com')`,
      [`${CODE}X`, SLUG, MOBILE],
    );
  } catch (error) {
    duplicateBlocked = error.code === "23505" || /duplicate key/i.test(error.message);
  }
  check("duplicate mobile on same tier is rejected", duplicateBlocked);

  const otherTier = await sql.query(
    `insert into bookings
       (code, event_slug, tier, quantity, promo_code, full_name, mobile, email)
     values ($1, $2, 'jalsa', 2, 'ISHQJALSA50', 'Smoke Test', $3, 'smoke@example.com')
     returning id`,
    [`${CODE}J`, SLUG, MOBILE],
  );
  check("same mobile may book the other tier", otherTier.length === 1);

  let badTierBlocked = false;
  try {
    await sql.query(
      `insert into bookings
         (code, event_slug, tier, quantity, promo_code, full_name, mobile, email)
       values ($1, $2, 'balcony', 1, 'X', 'Smoke Test', '9000000001', 'smoke@example.com')`,
      [`${CODE}B`, SLUG],
    );
  } catch (error) {
    badTierBlocked = /violates check constraint/i.test(error.message);
  }
  check("unknown tier is rejected", badTierBlocked);

  const overCapacity = await sql.query(
    `insert into bookings
       (code, event_slug, tier, quantity, promo_code, full_name, mobile, email)
     select $1, $2, 'baithak', 10, 'ISHQBAITHAK50', 'Smoke Test', '9000000002', 'smoke@example.com'
      where (select coalesce(sum(quantity), 0)
               from bookings
              where event_slug = $2 and tier = 'baithak' and status = 'confirmed') + 10 <= 5
     returning id`,
    [`${CODE}C`, SLUG],
  );
  check("conditional insert refuses to oversell", overCapacity.length === 0);

  const admitted = await sql.query(
    `update bookings
        set checked_in_count   = checked_in_count + 3,
            checked_in_at      = coalesce(checked_in_at, now()),
            last_checked_in_at = now()
      where code = $1 and status = 'confirmed' and checked_in_count + 3 <= quantity
     returning checked_in_count, checked_in_at`,
    [CODE],
  );
  check(
    "admit 3 of 4 passes",
    admitted[0]?.checked_in_count === 3 && admitted[0]?.checked_in_at !== null,
  );

  const overAdmit = await sql.query(
    `update bookings
        set checked_in_count = checked_in_count + 3
      where code = $1 and checked_in_count + 3 <= quantity
     returning id`,
    [CODE],
  );
  check("cannot admit more than the ticket holds", overAdmit.length === 0);

  const [stats] = await sql.query(
    `select count(*)::int as bookings,
            coalesce(sum(quantity), 0)::int as tickets,
            coalesce(sum(checked_in_count), 0)::int as admitted
       from bookings
      where event_slug = $1 and status = 'confirmed'`,
    [SLUG],
  );
  check(
    "gate stats aggregate",
    stats.bookings === 2 && stats.tickets === 6 && stats.admitted === 3,
    JSON.stringify(stats),
  );
} catch (error) {
  failed += 1;
  console.error(`\n  Unexpected error: ${error.message}`);
} finally {
  await cleanup();
  console.log("\n  Test rows removed.");
}

console.log(`\n  ${passed} passed, ${failed} failed\n`);
process.exit(failed > 0 ? 1 : 0);
