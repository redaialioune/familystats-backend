import { Response } from "express";
import { sessions as sessionsTable } from "./db/schema";
import { db } from "./db/sqlite";
import { eq } from "drizzle-orm";
import crypto from "node:crypto"

export async function createSession(userId: number): Promise<string> {
  const token = generateToken();
  await db.insert(sessionsTable).values({
    userId: userId,
    token: token,
    expiresAt: getDuration("expiresAt"),
    revokesAt: getDuration("revokesAt")
  });

  return token;
}

export async function createSessionCookie(token: string, res: Response) {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV! == "production",
    sameSite: "strict",
    maxAge: getDuration("revokesAt")
  });
}

export async function renewSession(sessionId: number): Promise<string> {
  const token = generateToken();
  await db.update(sessionsTable)
    .set({ token: token, expiresAt: getDuration("expiresAt") })
    .where(eq(sessionsTable.id, sessionId));

  return token;
}

export async function revokeSession(id: number) {
  await db.delete(sessionsTable).where(eq(sessionsTable.id, id));
}

// SESSION UTILS //
function getDuration(key: "expiresAt" | "revokesAt"): number {
  if (key == "expiresAt") {
    return Date.now() + (15 * 60 * 1000);
  }

  return Date.now() + (6 * 30 * 24 * 60 * 60 * 1000);
}

export function generateToken(): string {
  return crypto.randomBytes(350).toString("base64url");
}

export async function findSession(key: keyof typeof sessionsTable, data: unknown) {
  if (typeof data === "undefined") {
    return undefined;
  }

  const session = await db.query.sessions.findFirst({
    where: (sessions, {eq}) => eq(sessions[key], data)
  });

  return session;
}