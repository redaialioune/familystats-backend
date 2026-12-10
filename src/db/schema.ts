import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core"
import { Provider } from "../types";

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("passwordHash"),
  photo: text("photo"),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date())
});

export const sessions = sqliteTable("sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull(),
  expiresAt: integer("expiresAt", { mode: "timestamp" }).notNull(),
  revokesAt: integer("revokesAt", { mode: "timestamp" }).notNull()
});

// users who registered or logged in with a third-party
export const identities = sqliteTable("identities", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  provider: text("provider").$type<Provider>().notNull(), // scalable
  subject: text("subject").notNull()
});

// family members
export const members = sqliteTable("members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  firstName: text("firstName").notNull(),
  familyName: text("familyName").notNull(),
  born: integer("bornAt", { mode: "timestamp" }).notNull(),
  behaviour: integer("behaviour").notNull().default(20),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date())
});

export const mischief = sqliteTable("mischief", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  memberId: integer("memberId").notNull().references(() => members.id, { onDelete: "cascade" }),
  deduction: integer("deduction").notNull(), // cost applied to the behaviour note (-4, -2 etc.)
  comment: text("comment").notNull(),
  createdAt: integer("createdAt", { mode: "timestamp" }).notNull().$defaultFn(() => new Date())
});