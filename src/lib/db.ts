import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("Missing MONGODB_URI environment variable");

// Reuse one client across hot reloads in development and across invocations in production.
const globalForMongo = globalThis as unknown as { _mongoClient?: MongoClient };

// Short timeouts: a healthy connection to Atlas takes about a second, and a stuck attempt should fail
// fast so connectMongo() can retry it, instead of making the visitor wait 30 seconds for an error page.
export const mongoClient =
  globalForMongo._mongoClient ??
  new MongoClient(uri, { maxIdleTimeMS: 5000, serverSelectionTimeoutMS: 8000, connectTimeoutMS: 8000 });
if (process.env.NODE_ENV !== "production") globalForMongo._mongoClient = mongoClient;

// On Vercel, keeps the function alive until idle connections are released, so a paused function
// does not wake up holding dead ones. Does nothing elsewhere.
attachDatabasePool(mongoClient);

export const db: Db = mongoClient.db(process.env.DB_NAME ?? "caterpro");

// Call before using the database. If a connection attempt fails, the driver keeps that closed
// connection and every later query fails with "Topology is closed". connect() replaces a closed
// connection with a new one, and returns at once when the current one is open.
// An attempt started in the background (BetterAuth builds its indexes outside any request) can be
// frozen when Vercel pauses the function, and fails when it wakes. A second, fresh attempt then
// usually connects at once, so try twice before giving up.
export async function connectMongo() {
  try {
    await mongoClient.connect();
  } catch (error) {
    console.warn("MongoDB connection failed, retrying once:", error instanceof Error ? error.name : error);
    await mongoClient.connect();
  }
}
