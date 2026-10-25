import { db } from "./db/sqlite";
import { Member } from "./types";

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

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}