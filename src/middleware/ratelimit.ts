import { ResponseError } from "@/resp";
import { Router } from "express"
import { rateLimit } from "express-rate-limit"

const router = Router();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: ResponseError.ratelimit
});

router.use("/", limiter);

export default router;