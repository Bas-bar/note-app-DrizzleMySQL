import {
  useSuspenseQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { notesListQueryOptions } from "../utils/notes";
import { addNote, NewNoteInput, Note } from "./api/notes";
import { useState } from "react";

export const Route = createFileRoute("/notes")({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(notesListQueryOptions()),
  component: NotesPage,
});

function NotesPage() {
  const { data: notes } = useSuspenseQuery(notesListQueryOptions());
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const mutation = useMutation<Note, Error, NewNoteInput>({
    mutationFn: (newNote) => addNote({ data: newNote }),
    onMutate: async (newNote) => {
      await queryClient.cancelQueries({ queryKey: ["notes"] });
      const previous = queryClient.getQueryData(["notes"]);
      queryClient.setQueryData(["notes"], (old: any) => [
        ...old,
        { id: Date.now(), ...newNote },
      ]);
      return { previous };
    },
    // onError: (_err, _newNote, context) => {
    //   queryClient.setQueryData(["notes"], context?.previous);
    // },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
    onSuccess: () => {
      setTitle("");
      setBody("");
    },
  });

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Anteckningar</h1>

      <ul className="space-y-3 mb-6">
        {notes.map((note) => (
          <li key={note.id}>
            <a
              href={`/notes/${note.id}`}
              className="block p-3 border rounded hover:bg-gray-50"
            >
              <h2 className="font-semibold">{note.title}</h2>
              {note.body && (
                <p className="text-sm text-gray-600">{note.body}</p>
              )}
            </a>
          </li>
        ))}
      </ul>

      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();

          if (!title) return;

          mutation.mutate({ title, body });
        }}
      >
        <input
          className="border p-2 w-full rounded"
          placeholder="Titel"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          className="border p-2 w-full rounded"
          placeholder="Text"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <button
          disabled={!title || mutation.isPending}
          className="bg-blue-600 text-white px-4 py-2 rounded w-full"
        >
          {mutation.isPending ? "Lägger till..." : "Lägg till anteckning"}
        </button>
      </form>
    </div>
  );
}
