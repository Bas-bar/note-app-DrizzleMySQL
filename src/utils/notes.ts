import { QueryOptions } from "@tanstack/react-query";
import { getNotes, getNoteById, Note } from "../api/notes";

export const notesListQueryOptions = (): QueryOptions<Note[]> => ({
  queryKey: ["notes"],
  queryFn: getNotes,
  suspense: true,
});

export const noteByIdQueryOptions = (id: number): QueryOptions<Note> => ({
  queryKey: ["notes", id],
  queryFn: () => getNoteById(id),
  suspense: true,
});
