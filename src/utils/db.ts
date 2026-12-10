import { InferSelectModel } from "drizzle-orm";
import { users as usersTable } from "../db/schema";
import { db } from "../db/sqlite";
import { Member } from "../types";

export async function getMember(userId: number, id: number): Promise<Member | undefined> {
  const memberData = await db.query.members.findFirst({
    where: (members, {eq}) => eq(members.id, id)
  });

  if (memberData === undefined || memberData.userId !== userId) {
    return undefined;
  }

  return memberData;
}

export async function getUser(username: string, email: string): Promise<InferSelectModel<typeof usersTable> | undefined> {
  const userData = await db.query.users.findFirst({
    where: (users, {eq, or}) => or(eq(users.username, username), eq(users.email, email))
  });

  return userData;
}

export async function validateMember(userId: number, id: number): Promise<boolean> {
  const memberData = await db.query.members.findFirst({
    where: (members, {eq}) => eq(members.id, id)
  });

  return memberData !== undefined && memberData.userId === userId;
}