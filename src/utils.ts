import { db } from "./db/sqlite";

export function toNumber(from: string): number | undefined {
  const parsed = Number.parseInt(from, 10);
  if (Number.isNaN(parsed) || String(parsed) != from.trim()) {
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