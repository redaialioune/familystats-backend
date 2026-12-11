import { ResponseError } from "@/resp";
import { Router } from "express"
import { rateLimit } from "express-rate-limit"

const router = Router();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 150,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: ResponseError.ratelimit
});

const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 100,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: ResponseError.ratelimit
});

router.use("/", limiter);
router.use("/auth/refresh", refreshLimiter);

export default router;