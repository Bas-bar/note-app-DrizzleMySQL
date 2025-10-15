import {
  mysqlTable,
  serial,
  varchar,
  text,
  timestamp,
} from "drizzle-orm/mysql-core";

export const notes = mysqlTable("notes", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }),
  content: text("content"),
  createdAt: timestamp("createdAt", { mode: "string" }).defaultNow(),
});

// Exportera typer (valfritt)
export type NewNote = {
  title: string;
  content?: string;
};
