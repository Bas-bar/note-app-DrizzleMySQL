import {
  createFileRoute,
  useNavigate,
  useParams,
} from "@tanstack/react-router";
import {
  useSuspenseQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { noteByIdQueryOptions } from "../utils/notes";
import { updateNote, deleteNote, Note } from "./api/notes";
import { useState } from "react";

export const Route = createFileRoute("/notes_/$id")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(
      noteByIdQueryOptions(Number(params.id))
    ),
  component: NoteDetailPage,
});

function NoteDetailPage() {
  const { id } = useParams({ from: "/notes_/$id" });
  const noteId = Number(id);
  const { data: note } = useSuspenseQuery(noteByIdQueryOptions(noteId));
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body ?? "");

  type UpdateNoteInput = {
    id: number;
    title: string;
    body: string;
  };

  const updateMutation = useMutation<Note, Error, UpdateNoteInput>({
    mutationFn: (data) => updateNote({ data }),
    onMutate: async (newData) => {
      const prev = queryClient.getQueryData(["notes", noteId]);
      queryClient.setQueryData(["notes", noteId], (old: any) => ({
        ...old,
        ...newData,
      }));
      return { prev };
    },
    // onError: (_err, _newData, ctx) => {
    //   queryClient.setQueryData(["notes", noteId], ctx?.prev);
    // },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["notes", noteId] });
    },
  });

  const deleteMutation = useMutation<Note, Error, number>({
    mutationFn: (id) => deleteNote({ data: id }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      navigate({ to: "/notes" });
    },
  });

  return (
    <div className="p-4 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Redigera anteckning</h1>

      <input
        className="border p-2 w-full rounded mb-2"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        className="border p-2 w-full rounded mb-4"
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />

      <div className="flex gap-2">
        <button
          onClick={() => updateMutation.mutate({ id: note.id, title, body })}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          Spara
        </button>
        <button
          onClick={() => deleteMutation.mutate(note.id)}
          className="bg-red-600 text-white px-4 py-2 rounded"
        >
          Ta bort
        </button>
      </div>
    </div>
  );
}
