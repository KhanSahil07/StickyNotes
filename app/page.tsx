"use client";

import Navbar from "../components/navbar/page";
import { Button } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";

type Note = {
  _id: string;
  title: string;
  content: string;
};

export default function Home() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [notes, setNotes] = useState<Note[]>([]);
  const [showNotes, setShowNotes] = useState(false);

  const [editedID, setEditedId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  // ✅ Animated success message
  const [successMsg, setSuccessMsg] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const successTimerRef = useRef<number | null>(null);

  // ✅ Single note full screen view
  const [viewNote, setViewNote] = useState<Note | null>(null);

  async function fetchNotes() {
    const response = await axios.get("/api/notes");
    setNotes(response.data.notes ?? response.data);
  }

  useEffect(() => {
    fetchNotes();

    // ESC closes fullscreen note
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setViewNote(null);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function triggerSuccess(message: string) {
    setSuccessMsg(message);
    setShowSuccess(true);

    if (successTimerRef.current) window.clearTimeout(successTimerRef.current);
    successTimerRef.current = window.setTimeout(() => {
      setShowSuccess(false);
    }, 2000);
  }

  async function addNote(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const noteTitle = title.trim();

    await axios.post("/api/notes", {
      title: noteTitle,
      content: content.trim(),
    });

    setTitle("");
    setContent("");

    await fetchNotes();

    // after creating, show notes screen + animated message
    setShowNotes(true);
    triggerSuccess(`✅ "${noteTitle}" created!`);
  }

  async function deleteNote(id: string) {
    await axios.delete(`/api/notes/${id}`);
    await fetchNotes();
    triggerSuccess("✅ Note deleted!");
  }

  function startEdit(note: Note) {
    setEditedId(note._id);
    setEditTitle(note.title);
    setEditContent(note.content);
  }

  function cancelEdit() {
    setEditedId(null);
    setEditTitle("");
    setEditContent("");
  }

  async function saveEdit(id: string) {
    if (!editTitle.trim() || !editContent.trim()) return;

    await axios.put(`/api/notes/${id}`, {
      title: editTitle.trim(),
      content: editContent.trim(),
    });

    cancelEdit();
    await fetchNotes();
    triggerSuccess("✅ Note updated!");
  }

  return (
    <>
      <Navbar
        showNotes={showNotes}
        onViewNotes={async () => {
          await fetchNotes();
          setShowNotes(true);
        }}
        onBack={() => {
          setShowNotes(false);
          cancelEdit();
        }}
      />

      {/* ✅ Animated success message */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -18, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50
                       bg-white border-2 border-black rounded-lg px-4 py-2 shadow-md"
          >
            <p className="font-semibold">{successMsg}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ✅ Fullscreen single note modal */}
      <AnimatePresence>
        {viewNote && (
          <motion.div
            className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setViewNote(null)}
          >
            <motion.div
              className="bg-white w-full max-w-3xl rounded-2xl border-4 border-black shadow-xl p-4"
              initial={{ scale: 0.95, y: 10, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 10, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold break-words">
                  {viewNote.title}
                </h2>
                <Button variant="secondary" onClick={() => setViewNote(null)}>
                  ✕ Close
                </Button>
              </div>

              <div className="mt-4 h-[70vh] overflow-y-auto no-scrollbar border rounded-lg p-3 bg-stone-100">
                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                  {viewNote.content}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ✅ IMPORTANT: outer page scroll removed */}
      <main className="bg-stone-200 min-h-screen flex items-center justify-center overflow-hidden">
        {!showNotes ? (
          // ✅ ADD NOTE SCREEN
          <section className="flex justify-center flex-col border-10 border-stone-300 p-3 bg-yellow-100/70 rounded-2xl items-center">
            <div className="border-4 border-black rounded-lg p-4 w-fit bg-white">
              <h1 className="text-2xl font-bold text-center mb-2">Add Notes</h1>

              <form onSubmit={addNote} className="flex flex-col gap-3">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Title"
                  minLength={3}
                  className="border rounded p-2"
                />

                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Content"
                  minLength={10}
                  maxLength={1000}
                  className="border rounded p-2 h-24"
                />

                <Button>Submit</Button>

                <div className="bg-stone-500/30 p-3 rounded-lg">
                  <p>
                    “The revolution is not an apple that falls when it is ripe.
                    You have to make it fall.”
                  </p>
                </div>
              </form>
            </div>
          </section>
        ) : (
          // ✅ NOTES ONLY SCREEN (scrollable, scrollbar hidden)
          <section className="p-4 w-full">
            <h2 className="text-xl font-bold text-center mb-4">Your Notes</h2>

            <div className="max-w-6xl mx-auto h-[calc(100vh-140px)] overflow-y-auto no-scrollbar">
              <AnimatePresence>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 12 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
                >
                  {notes.map((note) => (
                    <motion.div
                      key={note._id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      // ✅ FIXED HEIGHT so long notes don't stretch other cards
                      className="bg-yellow-100 border rounded-lg p-3 h-[260px] flex flex-col"
                    >
                      {editedID === note._id ? (
                        <>
                          <input
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="border rounded p-2 w-full"
                          />

                          <textarea
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            className="border rounded p-2 w-full h-24 mt-2"
                          />

                          <div className="flex gap-2 mt-2 mt-auto">
                            <Button onClick={() => saveEdit(note._id)}>
                              Save
                            </Button>
                            <Button variant="secondary" onClick={cancelEdit}>
                              Cancel
                            </Button>
                          </div>
                        </>
                      ) : (
                        <>
                          <h3 className="font-bold text-lg text-center">
                            <span className="block text-sm font-semibold">
                              Title:
                            </span>
                            {note.title}
                          </h3>

                          {/* ✅ content clamped so card height stays fixed */}
                          <div className="mt-2 flex-1 overflow-hidden">
                            <p className="text-sm whitespace-pre-wrap line-clamp-6">
                              <span className="block font-semibold text-center">
                                Content:
                              </span>
                              {note.content}
                            </p>
                          </div>

                          <div className="flex gap-2 mt-3 mt-auto">
                            <Button
                              variant="secondary"
                              onClick={() => startEdit(note)}
                            >
                              Edit
                            </Button>

                            <Button onClick={() => setViewNote(note)}>
                              View
                            </Button>

                            <Button
                              variant="destructive"
                              onClick={() => deleteNote(note._id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </>
                      )}
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
