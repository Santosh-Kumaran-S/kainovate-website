#!/usr/bin/env node
// Creates (or resets) an administrator from the command line.
// Usage: node scripts/create-admin.mjs "Full Name" admin@example.com   (password is prompted)
import { randomBytes, scrypt } from "node:crypto";
import { createInterface } from "node:readline";
import { readFileSync, existsSync } from "node:fs";
import pg from "pg";

if (existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const [name, email] = process.argv.slice(2);
if (!name || !email || !process.env.DATABASE_URL) {
  console.error('Usage: DATABASE_URL=... node scripts/create-admin.mjs "Full Name" email@example.com');
  process.exit(1);
}
const rl = createInterface({ input: process.stdin, output: process.stdout });
const password = await new Promise((res) => rl.question("Password (min 12 chars, upper+lower+number): ", res));
rl.close();
if (password.length < 12 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
  console.error("Password does not meet the policy.");
  process.exit(1);
}
const salt = randomBytes(16);
const key = await new Promise((res, rej) => scrypt(password, salt, 64, (e, k) => (e ? rej(e) : res(k))));
const hash = `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query(
  `insert into users (email, name, password_hash, role, active) values ($1,$2,$3,'admin',true)
   on conflict (email) do update set password_hash = excluded.password_hash, name = excluded.name, role = 'admin', active = true`,
  [email.toLowerCase(), name, hash],
);
await client.end();
console.log(`Administrator ${email} is ready.`);
