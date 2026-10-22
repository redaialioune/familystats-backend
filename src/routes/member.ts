import { Router } from "express";
import { Member, MemberPatchRequest, MemberPostRequest } from "../types";
import { db } from "../db/sqlite";
import { members as membersTable } from "../db/schema";
import { eq } from "drizzle-orm";
import { toNumber } from "../utils";
import { ResponseError, ResponseSuccess } from "../resp";

const router = Router();

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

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

  ResponseSuccess.array(res, 200, members);
});

router.delete("/:id", async (req, res) => {
  if (req.user == undefined) {
    return;
  }

  const id = toNumber(req.params.id);
  if (id === undefined) {
    ResponseError.invalid_url_params(res, "expected the id to be an integer.");
    return;
  }

  const accessible = await validateMember(req.user.id, id);
  if (!accessible) {
    ResponseError.no_access(res, "you cannot delete a member that you do not have access to.");
    return;
  }

  await db.delete(membersTable).where(eq(membersTable.id, id));
  ResponseSuccess.object(res, 204);
})

router.post("/", async (req, res) => {
  if (req.user === undefined) {
    return;
  }

  const { firstName, familyName, born } = req.body as MemberPostRequest;
  if (!firstName || !familyName || !born) {
    ResponseError.missing_fields(res, "missing required fields.");
    return;
  }

  const members = await db.insert(membersTable).values({
    userId: req.user.id,
    firstName: firstName,
    familyName: familyName,
    born: new Date(born)
  }).returning();

  ResponseSuccess.object(res, 201, members[0]);
});

router.patch("/:id", async (req, res) => {
  const { behaviour_note } = req.body as MemberPatchRequest;
  if (req.user === undefined) {
    return;
  }
  
  const id = toNumber(req.params.id);
  if (id === undefined) {
    ResponseError.invalid_url_params(res, "expected the id to be an integer.");
    return;
  }

  const accessible = await validateMember(req.user.id, id);
  if (!accessible) {
    ResponseError.no_access(res, "you cannot delete a member that you do not have access to.");
    return;
  }

  // PATCHES //
  if (behaviour_note !== undefined && typeof behaviour_note == "number") {
    const clamped = clamp(behaviour_note, 0, 20);
    await db.update(membersTable).set({ behaviour: clamped }).where(eq(membersTable.id, id));
  }
  //         //

  ResponseSuccess.object(res, 200);
});

export default router;