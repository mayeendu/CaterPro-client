import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";
import { connectMongo } from "@/lib/db";

const handler = toNextJsHandler(auth);

export async function GET(request: Request) {
  await connectMongo();
  return handler.GET(request);
}

export async function POST(request: Request) {
  await connectMongo();
  return handler.POST(request);
}
