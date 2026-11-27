import { Request, Response } from "express";
import { User } from "../types";
import jwt from "jsonwebtoken"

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