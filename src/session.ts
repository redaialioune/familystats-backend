import { Response } from "express";
import { sessions as sessionsTable } from "./db/schema";
import { db } from "./db/sqlite";
import { User } from "./types";
import crypto from "node:crypto"

export async function createSession(user: User): Promise<string> {
  const token = crypto.randomBytes(350).toString("base64url");
  await db.insert(sessionsTable).values({
    userId: user.id,
    token: token,
    expiresAt: Date.now() + (15 * 60 * 1000),
    revokesAt: Date.now() + (7 * 24 * 60 * 60 * 1000)
  });

  return token;
}

export async function sendSessionCookie(token: string, res: Response) {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV! == "production",
    sameSite: "strict"
  });
}