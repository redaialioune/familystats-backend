import { Router } from "express";
import { Member, MemberPostRequest } from "../types";
import { db } from "../db/sqlite";
import { members as membersTable } from "../db/schema";
import { eq } from "drizzle-orm";

const router = Router();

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

  const idStr = req.params.id;
  const id = Number.parseInt(idStr, 10);
  if (Number.isNaN(id) || String(id) != idStr.trim()) {
    res.status(400).json({
      status: "error",
      error: "invalid_url",
      message: "expected the id to be an integer."
    });
    return;
  }

  await db.delete(membersTable).where(eq(membersTable.id, id));
  res.status(400).json({ status: "ok", id: id });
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
  }).returning({ id: membersTable.id });

  res.status(201).json({ status: "ok", id: members[0].id });
});

export default router;