import "server-only";

/**
 * Centralized, validated access to environment configuration.
 * Kept tiny and dependency-free so it can be imported from scripts too
 * (scripts import the values via process.env directly where "server-only"
 * would get in the way; see scripts/*.ts).
 */

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === "") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  databaseUrl: process.env.DATABASE_URL ?? "./data/store.db",
  storageDir: process.env.STORAGE_DIR ?? "./storage",
  sessionSecret: required("SESSION_SECRET", "dev-insecure-secret-change-me"),
  paymentProvider: (process.env.PAYMENT_PROVIDER ?? "mock") as "mock" | "stripe",
  isProd: process.env.NODE_ENV === "production",
};
