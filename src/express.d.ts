import { User as CustomUser } from "./types"
import "express"

declare global {
  namespace Express {
    interface User extends CustomUser {}
  }
}