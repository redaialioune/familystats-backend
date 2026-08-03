import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core"
import { Provider, CommentIssuer } from "../types";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  photo: text("photo"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date())
});

// users who registered or logged in with a third-party
export const identities = sqliteTable("identities", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  provider: text("provider").$type<Provider>().notNull(), // scalable
  subject: text("subject").notNull()
});

// family members
export const members = sqliteTable("members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  firstName: text("firstName").notNull(),
  familyName: text("familyName").notNull(),
  born: integer("born_at", { mode: "timestamp" }).notNull(),
  behaviour: integer("behaviour").notNull().default(20),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date())
});

export const mischief = sqliteTable("mischief", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  memberId: integer("member_id").notNull().references(() => members.id, { onDelete: "cascade" }),
  cost: integer("cost").notNull(), // cost applied to the behaviour note (-4, -2 etc.)
  comment: text("comment"),
  commentBy: text("comment_by").$type<CommentIssuer>().default("Mother"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date())
});