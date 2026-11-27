import { Router } from "express";
import { ResponseError, ResponseSuccess } from "../resp";

const router = Router();

router.post("/register", (req, res) => {
  const token = req.cookies?.token;
  if (token !== undefined) {
    return ResponseError.no_access(res);
  }

  ResponseSuccess.object(res, 204);
});

export default router;