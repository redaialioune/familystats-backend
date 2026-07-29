import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core"
import { Provider } from "../types";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date())
});

// users who registered or logged in with a third-party
export const identities = sqliteTable("identities", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  provider: text("provider").$type<Provider>().notNull(), // scalable
  subject: text("subject").notNull()
});