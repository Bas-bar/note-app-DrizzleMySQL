// src/api/notes.ts
import { createServerFn } from "@tanstack/react-start";
import { db } from "../db/client";
import { notes } from "../db/schema";
import { eq } from "drizzle-orm";

export type Note = {
  id: number;
  title: string;
  content?: string;
  createdAt: string;
};

// --- Read all ---
export const getNotes = createServerFn<undefined, Note[]>({
  method: "GET",
}).handler(async () => {
  const rows = await db.select().from(notes).orderBy(notes.createdAt.desc());
  return rows as Note[];
});

// --- Read one ---
export const getNoteById = createServerFn<number, Note>({ method: "GET" })
  .inputValidator((id) => {
    const n = Number(id);
    if (!Number.isFinite(n) || n <= 0) throw new Error("Ogiltigt id");
    return n;
  })
  .handler(async ({ data }) => {
    const row = await db
      .select()
      .from(notes)
      .where(eq(notes.id, data))
      .limit(1);
    if (!row || row.length === 0) throw new Error("Not found");
    return row[0] as Note;
  });

// --- Create ---
export const addNote = createServerFn<
  { title: string; content?: string },
  Note
>({ method: "POST" })
  .inputValidator((payload) => {
    if (!payload || typeof payload.title !== "string" || !payload.title.trim())
      throw new Error("Titel är obligatorisk");
    return {
      title: payload.title.trim(),
      content: (payload.content ?? "").trim(),
    };
  })
  .handler(async ({ data }) => {
    const res = await db
      .insert(notes)
      .values({
        title: data.title,
        content: data.content ?? null,
      })
      .returning();
    // returning() returns inserted rows — MySQL driver may behave different; handle accordingly
    const inserted = Array.isArray(res) ? res[0] : res;
    return inserted as Note;
  });

// --- Update ---
export const updateNote = createServerFn<Partial<Note> & { id: number }, Note>({
  method: "POST",
})
  .inputValidator((payload) => {
    if (!payload.id) throw new Error("Ogiltigt id");
    if (!payload.title || typeof payload.title !== "string")
      throw new Error("Titel är obligatorisk");
    return payload;
  })
  .handler(async ({ data }) => {
    await db
      .update(notes)
      .set({
        title: data.title,
        content: data.content ?? null,
      })
      .where(eq(notes.id, data.id));
    const row = await db
      .select()
      .from(notes)
      .where(eq(notes.id, data.id))
      .limit(1);
    if (!row || row.length === 0) throw new Error("Not found after update");
    return row[0] as Note;
  });

// --- Delete ---
export const deleteNote = createServerFn<number, Note>({ method: "POST" })
  .inputValidator((id) => {
    const n = Number(id);
    if (!Number.isFinite(n) || n <= 0) throw new Error("Ogiltigt id");
    return n;
  })
  .handler(async ({ data }) => {
    // read row to return after delete
    const row = await db
      .select()
      .from(notes)
      .where(eq(notes.id, data))
      .limit(1);
    if (!row || row.length === 0) throw new Error("Not found");
    const toRemove = row[0] as Note;
    await db.delete(notes).where(eq(notes.id, data));
    return toRemove;
  });
