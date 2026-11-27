import { Request, Response } from "express";
import { db } from "./db/sqlite";
import { Member, User } from "./types";
import jwt from "jsonwebtoken"

export function toNumber(from: string): number | undefined {
  const parsed = Number.parseInt(from, 10);
  if (Number.isNaN(parsed) || String(parsed) !== from.trim()) {
    return undefined;
  }

  return parsed;
}

export async function validateMember(userId: number, id: number): Promise<boolean> {
  const memberData = await db.query.members.findFirst({
    where: (members, {eq}) => eq(members.id, id)
  });

  return memberData !== undefined && memberData.userId === userId;
}

export async function getMember(userId: number, id: number): Promise<Member | undefined> {
  const memberData = await db.query.members.findFirst({
    where: (members, {eq}) => eq(members.id, id)
  });

  if (memberData === undefined || memberData.userId !== userId) {
    return undefined;
  }

  return memberData;
}

export async function userExists(username: string, email: string): Promise<boolean> {
  const userData = await db.query.users.findFirst({
    where: (users, {eq, or}) => or(eq(users.username, username), eq(users.email, email))
  });

  return userData !== undefined;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

// TODO: move utils to a folder
// JWT-related //
export function verifyJWT(token: string): User | undefined {
  try {
    return jwt.verify(token, process.env.JWT_SECRET!) as User;
  } catch {
    return undefined;
  }
}

// TODO: make this a short-lived token and use refresh tokens every time they expire
export function createJWTToken(res: Response, req: Request) {
  if (req.user === undefined) {
    return;
  }
  
  const token = jwt.sign(req.user, process.env.JWT_SECRET!, { expiresIn: "7d" });
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV! == "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000  
  });
}