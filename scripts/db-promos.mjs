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
const [action, ...rest] = process.argv.slice(2);

function usage() {
  console.log(`
  Promo code management

    npm run db:promos -- list [eventSlug]
    npm run db:promos -- add <CODE> <eventSlug> <mehfil|baithak|jalsa> <maxTickets> [note]
    npm run db:promos -- disable <CODE>
    npm run db:promos -- enable <CODE>
    npm run db:promos -- remove <CODE>

  maxTickets is the cap per booking, not total stock. A code can be
  reused by any number of people.
`);
}

const norm = (s) => String(s).trim().toUpperCase().replace(/\s+/g, "");

try {
  if (action === "list") {
    const [slug] = rest;
    const rows = slug
      ? await sql`select * from promo_codes where event_slug = ${slug} order by tier, max_tickets`
      : await sql`select * from promo_codes order by event_slug, tier, max_tickets`;

    if (rows.length === 0) {
      console.log("\n  No promo codes defined.\n");
    } else {
      console.log("");
      console.log(
        "  " +
          "CODE".padEnd(18) +
          "EVENT".padEnd(16) +
          "TIER".padEnd(10) +
          "MAX".padEnd(6) +
          "ACTIVE",
      );
      for (const r of rows) {
        console.log(
          "  " +
            r.code.padEnd(18) +
            r.event_slug.padEnd(16) +
            r.tier.padEnd(10) +
            String(r.max_tickets).padEnd(6) +
            (r.active ? "yes" : "no"),
        );
      }
      console.log("");
    }
  } else if (action === "add") {
    const [rawCode, slug, tier, max, ...noteParts] = rest;
    if (!rawCode || !slug || !tier || !max) {
      usage();
      process.exit(1);
    }
    if (!["mehfil", "baithak", "jalsa"].includes(tier)) {
      console.error(`\n  Tier must be mehfil, baithak or jalsa, got "${tier}".\n`);
      process.exit(1);
    }
    const maxTickets = Number(max);
    if (!Number.isInteger(maxTickets) || maxTickets < 1 || maxTickets > 50) {
      console.error("\n  maxTickets must be a whole number from 1 to 50.\n");
      process.exit(1);
    }

    const code = norm(rawCode);
    const note = noteParts.join(" ") || null;
    await sql`
      insert into promo_codes (code, event_slug, tier, max_tickets, note, active)
      values (${code}, ${slug}, ${tier}, ${maxTickets}, ${note}, true)
      on conflict (code) do update
        set event_slug = excluded.event_slug,
            tier = excluded.tier,
            max_tickets = excluded.max_tickets,
            note = excluded.note,
            active = true
    `;
    console.log(`  ok  ${code} -> ${tier}, up to ${maxTickets} per booking`);
  } else if (action === "disable" || action === "enable") {
    const code = norm(rest[0] ?? "");
    if (!code) {
      usage();
      process.exit(1);
    }
    const rows = await sql`
      update promo_codes set active = ${action === "enable"}
       where code = ${code}
      returning code, active
    `;
    console.log(
      rows.length
        ? `  ok  ${rows[0].code} is now ${rows[0].active ? "active" : "disabled"}`
        : `  no code called ${code}`,
    );
  } else if (action === "remove") {
    const code = norm(rest[0] ?? "");
    const rows = await sql`delete from promo_codes where code = ${code} returning code`;
    console.log(rows.length ? `  removed ${rows[0].code}` : `  no code called ${code}`);
  } else {
    usage();
  }
} catch (error) {
  console.error(`\n  Failed: ${error.message}\n`);
  process.exit(1);
}
