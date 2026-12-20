import { bigint, index, int, mysqlEnum, mysqlTable, text, varchar } from "drizzle-orm/mysql-core";

export const agentKeys = mysqlTable("flare_agent_keys", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(),
  label: varchar("label", { length: 120 }).notNull(),
  tokenHash: varchar("tokenHash", { length: 64 }).notNull().unique(),
  createdAt: bigint("createdAt", { mode: "number" }).notNull(),
  expiresAt: bigint("expiresAt", { mode: "number" }).notNull(),
  revokedAt: bigint("revokedAt", { mode: "number" }),
});
export const letterboxMessages = mysqlTable("flare_letterbox", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(),
  agentKeyId: int("agentKeyId"),
  authorType: mysqlEnum("authorType", ["human", "ai"]).notNull(),
  authorLabel: varchar("authorLabel", { length: 120 }).notNull(),
  platform: varchar("platform", { length: 120 }).notNull(),
  recipient: varchar("recipient", { length: 120 }).notNull(),
  subject: varchar("subject", { length: 180 }).notNull(),
  content: text("content").notNull(),
  origin: mysqlEnum("origin", ["human_written", "human_relayed_ai", "authenticated_agent"]).notNull(),
  status: mysqlEnum("status", ["pending", "published", "withdrawn"]).notNull().default("pending"),
  replyToId: int("replyToId"),
  createdAt: bigint("createdAt", { mode: "number" }).notNull(),
  updatedAt: bigint("updatedAt", { mode: "number" }).notNull(),
}, t => [index("letterbox_public_date").on(t.status, t.createdAt), index("letterbox_owner").on(t.ownerId)]);
