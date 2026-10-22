import { Router } from "express";
import { Member, MemberPatchRequest, MemberPostRequest } from "../types";
import { db } from "../db/sqlite";
import { members as membersTable } from "../db/schema";
import { eq } from "drizzle-orm";
import { toNumber } from "../utils";

const router = Router();

async function validateMember(userId: number, id: number): Promise<boolean> {
  const memberData = await db.query.members.findFirst({
    where: (members, {eq}) => eq(members.id, id)
  });

  return memberData !== undefined && memberData.userId === userId;
}

router.get("/all", async (req, res) => {
  if (req.user == undefined) {
    return;
  }

  const members: Member[] = await db.select()
    .from(membersTable)
    .where(eq(membersTable.userId, req.user.id));

  res.status(200).json(members);
});

router.delete("/:id", async (req, res) => {
  if (req.user == undefined) {
    return;
  }

  const id = toNumber(req.params.id);
  // TODO: make a global error utility for backend that has all types of errors
  // and returns { status, error } with the message being custom
  if (id === undefined) {
    res.status(400).json({
      status: "error",
      error: "invalid_url",
      message: "expected the id to be an integer."
    });
    return;
  }

  const accessible = await validateMember(req.user.id, id);
  if (!accessible) {
    res.status(403).json({
      status: "error",
      error: "no_access",
      message: "you cannot delete a member that you do not have access to."
    });
    return;
  }

  await db.delete(membersTable).where(eq(membersTable.id, id));
  res.status(204).json({ status: "ok" });
})

router.post("/", async (req, res) => {
  const { firstName, familyName, born } = req.body as MemberPostRequest;
  if (!firstName || !familyName || !born) {
    res.status(400).json({ 
      status: "error",
      error: "missing_fields",
      message: "missing required fields." 
    });
    return;
  }

  if (req.user === undefined) {
    return;
  }

  const members = await db.insert(membersTable).values({
    userId: req.user.id,
    firstName: firstName,
    familyName: familyName,
    born: new Date(born)
  }).returning();

  res.status(201).json({ status: "ok", ...members[0] });
});

router.patch("/:id", async (req, res) => {
  const { behaviour_note } = req.body as MemberPatchRequest;
  if (req.user === undefined) {
    return;
  }
  
  const id = toNumber(req.params.id);
  if (id === undefined) {
    res.status(400).json({
      status: "error",
      error: "invalid_url",
      message: "expected the id to be an integer."
    });
    return;
  }

  const accessible = await validateMember(req.user.id, id);
  if (!accessible) {
    res.status(403).json({
      status: "error",
      error: "no_access",
      message: "you cannot delete a member that you do not have access to."
    });
    return;
  }

  if (behaviour_note !== undefined) {
    await db.update(membersTable).set({ behaviour: behaviour_note }).where(eq(membersTable.id, id));
    return;
  }

  res.status(200).json({ status: "ok" });
});

export default router;