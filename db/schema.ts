import { boolean, integer, jsonb, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  credits: integer("credit").default(3), 
  aiApiKey: text("aiApiKey"),
  aiBaseUrl: text("aiBaseUrl"),
  aiModel: text("aiModel"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  projectId: varchar("projectId").notNull().unique(),
  userEmail: varchar("userEmail").notNull(),
  projectName: varchar("projectName").notNull(),
  isArchived: boolean("isArchived").default(false).notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const WhiteboardData = pgTable("whiteboardData", {
  id: serial("id").primaryKey(),
  projectId: varchar("projectId").notNull().unique().references(()=>projects.projectId),
  elements: jsonb("elements"),
  appState: jsonb("appState"),
  files: jsonb("files"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow(),
})
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
