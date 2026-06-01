import { useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { calcStreak, today } from "../utils/streak";

export default function ReadingTracker() {
  // Persisted state — survives page refresh
  const [books, setBooks] = useLocalStorage("books", []);
  const [logs, setLogs] = useLocalStorage("reading-logs", []);
  const [activeBookId, setActiveBookId] = useLocalStorage("active-book", null);

  // Local state — only lives while component is mounted
  const [newTitle, setNewTitle] = useState("");
  const [pageGoal, setPageGoal] = useState(300);
  const [pagesInput, setPagesInput] = useState("");

  // Derived values — computed from state, not stored separately
  const activeBook = books.find((b) => b.id === activeBookId) ?? null;

  const totalPages = logs
    .filter((l) => l.bookId === activeBookId)
    .reduce((sum, l) => sum + l.pages, 0);

  const todayPages = logs
    .filter((l) => l.bookId === activeBookId && l.date === today())
    .reduce((sum, l) => sum + l.pages, 0);

  const streak = calcStreak(logs.map((l) => l.date));

  const progress = activeBook
    ? Math.min((totalPages / activeBook.goal) * 100, 100)
    : 0;

  // Handlers
  function addBook() {
    if (!newTitle.trim()) return;
    const book = {
      id: crypto.randomUUID(),
      title: newTitle.trim(),
      goal: Number(pageGoal),
    };
    setBooks((prev) => [...prev, book]);
    setActiveBookId(book.id);
    setNewTitle("");
    setPageGoal(300);
  }

  function logPages() {
    const pages = Number(pagesInput);
    if (!activeBook || pages <= 0) return;
    setLogs((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        bookId: activeBook.id,
        pages,
        date: today(),
      },
    ]);
    setPagesInput("");
  }

  return (
    <section style={styles.card}>
      <div style={styles.cardHeader}>
        <h2 style={styles.heading}>📖 Reading</h2>
        <span style={styles.streak}>🔥 {streak} day streak</span>
      </div>

      {/* Add a book */}
      <div style={styles.row}>
        <input
          style={styles.input}
          placeholder="Book title"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addBook()}
        />
        <input
          style={{ ...styles.input, width: 80 }}
          type="number"
          placeholder="Pages"
          value={pageGoal}
          onChange={(e) => setPageGoal(e.target.value)}
        />
        <button style={styles.btn} onClick={addBook}>
          Add
        </button>
      </div>

      {/* Book selector */}
      {books.length > 0 && (
        <select
          style={styles.input}
          value={activeBookId ?? ""}
          onChange={(e) => setActiveBookId(e.target.value)}
        >
          {books.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title} — {b.goal} pages
            </option>
          ))}
        </select>
      )}

      {/* Progress */}
      {activeBook && (
        <>
          <div style={styles.progressTrack}>
            <div
              style={{ ...styles.progressFill, width: `${progress}%` }}
            />
          </div>
          <p style={styles.meta}>
            {totalPages} / {activeBook.goal} pages &nbsp;·&nbsp;
            {Math.round(progress)}% complete
          </p>

          {/* Log pages */}
          <div style={styles.row}>
            <input
              style={styles.input}
              type="number"
              placeholder="Pages read today"
              value={pagesInput}
              onChange={(e) => setPagesInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && logPages()}
            />
            <button style={styles.btn} onClick={logPages}>
              Log
            </button>
          </div>

          {todayPages > 0 && (
            <p style={styles.meta}>✅ {todayPages} pages logged today</p>
          )}
        </>
      )}
    </section>
  );
}

const styles = {
  card: {
    background: "#1a1a1a",
    borderRadius: 16,
    padding: "1.25rem",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heading: { fontSize: 18, fontWeight: 600 },
  streak: {
    background: "#2a1f00",
    color: "#f5a623",
    padding: "4px 12px",
    borderRadius: 99,
    fontSize: 13,
    fontWeight: 500,
  },
  row: { display: "flex", gap: 8 },
  input: {
    flex: 1,
    padding: "8px 12px",
    borderRadius: 8,
    border: "1px solid #333",
    background: "#111",
    color: "#f0f0f0",
    fontSize: 14,
    outline: "none",
  },
  btn: {
    padding: "8px 16px",
    borderRadius: 8,
    border: "none",
    background: "#7c3aed",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: 14,
  },
  progressTrack: {
    height: 8,
    background: "#2a2a2a",
    borderRadius: 99,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    background: "#7c3aed",
    borderRadius: 99,
    transition: "width 0.4s ease",
  },
  meta: { fontSize: 13, color: "#888" },
};