import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const backendRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const workspaceEnv = resolve(backendRoot, "../.env");
dotenv.config({ path: workspaceEnv });
dotenv.config({ path: resolve(backendRoot, ".env"), override: false });

const required = ["MONGODB_URI", "JWT_SECRET"];
for (const name of required) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}

if (process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters long.");
}

const jwtExpiresIn = process.env.JWT_EXPIRES_IN ?? "30m";
if (jwtExpiresIn !== "30m") {
  throw new Error("JWT_EXPIRES_IN must be 30m.");
}

export const config = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 5000),
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn,
  frontendUrl: process.env.FRONTEND_URL ?? "http://localhost:5173",
  developmentAuthEnabled: process.env.DEVELOPMENT_AUTH_ENABLED === "true",
  seedPassword: process.env.SEED_PASSWORD ?? "ChangeMe123!"
};

if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
  throw new Error("PORT must be a valid TCP port.");
}

if (config.developmentAuthEnabled && config.nodeEnv === "production") {
  throw new Error("Development authentication cannot be enabled in production.");
}
