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

export async function userExists(username: string, email: string): Promise<boolean> {
  const userData = await db.query.users.findFirst({
    where: (users, {eq, or}) => or(eq(users.username, username), eq(users.email, email))
  });

  return userData !== undefined;
}