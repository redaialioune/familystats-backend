import { ResponseError, ResponseSuccess } from "@/resp";
import { Request, Response } from "express";

function refresh(req: Request, res: Response) {
  if (req.user === undefined) {
    return ResponseError.no_access(res);;
  }

  if (req.user.username !== "" || req.user.email !== "") {
    return ResponseError.no_access(res);
  }

  console.log(req.user);
  ResponseSuccess.object(res, 200);
}

export default refresh;