import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const examplePath = resolve(root, ".env.example");
const envPath = resolve(root, ".env");

if (existsSync(envPath)) {
  console.log(".env already exists; leaving it unchanged.");
  process.exit(0);
}

const contents = readFileSync(examplePath, "utf8").replace(
  /^JWT_SECRET=.*$/m,
  `JWT_SECRET=${randomBytes(48).toString("base64url")}`
);
writeFileSync(envPath, contents, { flag: "wx", mode: 0o600 });
console.log("Created .env with a generated JWT secret. The secret was not printed.");
