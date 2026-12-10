import { ResponseError, ResponseSuccess } from "@/resp";
import { createSessionCookie, renewSession } from "@/session";
import { Request, Response } from "express";

async function refresh(req: Request, res: Response) {
  if (req.user === undefined) {
    return ResponseError.no_access(res);;
  }

  // refer to src/middleware/auth.ts (line 31) for why this works.
  if (req.user.username !== "" || req.user.email !== "") {
    return ResponseError.no_access(res);
  }

  const token = await renewSession(req.user.id);
  res.clearCookie("token");
  createSessionCookie(token, res);
  ResponseSuccess.object(res, 200);
}

export default refresh;