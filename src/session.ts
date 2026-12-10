import { sessions as sessionsTable } from "./db/schema";
import { db } from "./db/sqlite";
import { User } from "./types";
import crypto from "node:crypto"

export async function createSession(user: User) {
  await db.insert(sessionsTable).values({
    userId: user.id,
    token: crypto.randomBytes(350).toString("base64url"),
    expiresAt: Date.now() + (15 * 60 * 1000),
    revokesAt: Date.now() + (7 * 24 * 60 * 60 * 1000)
  });
}