import authMiddleware from "./auth"
import ratelimitMiddleware from "./ratelimit"

export class Middlewares {
  public static auth = authMiddleware;
  public static ratelimit = ratelimitMiddleware;
}