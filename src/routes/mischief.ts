import { db } from "../db/sqlite";
import { Router } from "express";
import { ResponseError, ResponseSuccess } from "../resp";
import { MemberPostRequest, MischiefPostRequest } from "../types";
import { clamp, toNumber, validateMember } from "../utils";
import { mischief as mischiefTable } from "../db/schema";

const router = Router();

router.post("/:memberId", async (req, res) => {
  if (req.user === undefined) {
    return;
  }

	const memberId = toNumber(req.params.memberId);
	if (memberId === undefined) {
    ResponseError.invalid_url_params(res, "expected the member id to be an integer.");
    return;
  }

	const accessible = await validateMember(req.user.id, memberId);
  if (!accessible) {
    ResponseError.no_access(res, "you cannot delete a member that you do not have access to.");
    return;
  }

  const { comment, deduction } = req.body as MischiefPostRequest;
  if (comment === undefined || deduction === undefined) {
    ResponseError.missing_fields(res, "missing required fields.");
    return;
  }

  if (typeof comment != "string" || typeof deduction != "number") {
    ResponseError.bad_fields(res, "bad fields.");
    return;
  }

	await db.insert(mischiefTable).values({
		memberId: memberId,
		deduction: clamp(deduction, 0, 20),
		comment: comment
	});

	ResponseSuccess.object(res, 201);
});

export default router;