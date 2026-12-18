import "server-only";
import { attachDatabasePool } from "@vercel/functions";
import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("Missing MONGODB_URI environment variable");

// Reuse one client across hot reloads in development and across invocations in production.
const globalForMongo = globalThis as unknown as { _mongoClient?: MongoClient };

export const mongoClient = globalForMongo._mongoClient ?? new MongoClient(uri, { maxIdleTimeMS: 5000 });
if (process.env.NODE_ENV !== "production") globalForMongo._mongoClient = mongoClient;

// On Vercel, keeps the function alive until idle connections are released, so a paused function
// does not wake up holding dead ones. Does nothing elsewhere.
attachDatabasePool(mongoClient);

export const db: Db = mongoClient.db(process.env.DB_NAME ?? "caterpro");

// Call before using the database. If a connection attempt fails, the driver keeps that closed
// connection and every later query fails with "Topology is closed". connect() replaces a closed
// connection with a new one, and returns at once when the current one is open.
export async function connectMongo() {
  await mongoClient.connect();
}
