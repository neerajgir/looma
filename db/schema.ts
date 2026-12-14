import { boolean, integer, jsonb, pgTable, real, serial, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/pg-core";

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

export const projectShares = pgTable("projectShares", {
  id: serial("id").primaryKey(),
  projectId: varchar("projectId")
    .notNull()
    .unique()
    .references(() => projects.projectId, { onDelete: "cascade" }),
  ownerEmail: varchar("ownerEmail").notNull(),
  token: varchar("token").notNull().unique(),
  permission: varchar("permission").notNull().default("view"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const projectPresence = pgTable(
  "projectPresence",
  {
    id: serial("id").primaryKey(),
    projectId: varchar("projectId").notNull(),
    clientId: varchar("clientId").notNull(),
    name: varchar("name").notNull(),
    color: varchar("color").notNull(),
    pointerX: real("pointerX"),
    pointerY: real("pointerY"),
    pointerTool: varchar("pointerTool"),
    pointerButton: varchar("pointerButton"),
    pointerUpdatedAt: timestamp("pointerUpdatedAt"),
    lastSeen: timestamp("lastSeen").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("projectPresence_client_unique").on(
      table.projectId,
      table.clientId
    ),
  ]
);

export const projectDocs = pgTable("projectDocs", {
  id: serial("id").primaryKey(),
  projectId: varchar("projectId")
    .notNull()
    .unique()
    .references(() => projects.projectId, { onDelete: "cascade" }),
  title: varchar("title").notNull(),
  markdown: text("markdown").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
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
