import { useLocalStorage } from "../hooks/useLocalStorage";
import { calcStreak, today } from "../utils/streak";

export default function Dashboard() {
  const [books] = useLocalStorage("books", []);
  const [logs] = useLocalStorage("reading-logs", []);
  const [activeBookId] = useLocalStorage("active-book", null);
  const [workouts] = useLocalStorage("workouts", []);
  const [weeklyGoal] = useLocalStorage("weekly-goal", 4);

  // Reading stats
  const activeBook = books.find((b) => b.id === activeBookId) ?? null;
  const totalPages = logs
    .filter((l) => l.bookId === activeBookId)
    .reduce((sum, l) => sum + l.pages, 0);
  const readingStreak = calcStreak(logs.map((l) => l.date));
  const readProgress = activeBook
    ? Math.min((totalPages / activeBook.goal) * 100, 100)
    : 0;

  // Workout stats
  const workoutStreak = calcStreak(workouts.map((w) => w.date));
  const startOfWeek = (() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d;
  })();
  const thisWeek = workouts.filter((w) => new Date(w.date) >= startOfWeek);
  const weekProgress = Math.min((thisWeek.length / weeklyGoal) * 100, 100);

  // Today's status
  const readToday = logs.some((l) => l.date === today());
  const workedOutToday = workouts.some((w) => w.date === today());
  const bothDoneToday = readToday && workedOutToday;

  return (
    <section style={styles.card}>
      <h2 style={styles.heading}>Today's overview</h2>

      {/* Daily status */}
      <div style={styles.statusRow}>
        <div style={{
          ...styles.statusPill,
          background: readToday ? "#1a0a3a" : "#1a1a1a",
          color: readToday ? "#a78bfa" : "#555",
          border: `1px solid ${readToday ? "#7c3aed" : "#333"}`,
        }}>
          📖 {readToday ? "Read today" : "No reading yet"}
        </div>
        <div style={{
          ...styles.statusPill,
          background: workedOutToday ? "#002a1f" : "#1a1a1a",
          color: workedOutToday ? "#34d399" : "#555",
          border: `1px solid ${workedOutToday ? "#059669" : "#333"}`,
        }}>
          💪 {workedOutToday ? "Worked out" : "No workout yet"}
        </div>
      </div>

      {bothDoneToday && (
        <div style={styles.winBanner}>
          🎉 You're crushing it today, Daniel!
        </div>
      )}

      {/* Stat grid */}
      <div style={styles.statGrid}>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Reading streak</span>
          <span style={styles.statValue}>🔥 {readingStreak}d</span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Workout streak</span>
          <span style={styles.statValue}>🔥 {workoutStreak}d</span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Pages this book</span>
          <span style={styles.statValue}>{totalPages}</span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Workouts this week</span>
          <span style={styles.statValue}>{thisWeek.length}/{weeklyGoal}</span>
        </div>
      </div>

      {/* Reading progress */}
      {activeBook && (
        <div>
          <div style={styles.progressLabel}>
            <span style={styles.meta}>{activeBook.title}</span>
            <span style={styles.meta}>{Math.round(readProgress)}%</span>
          </div>
          <div style={styles.progressTrack}>
            <div style={{ ...styles.progressFill, width: `${readProgress}%`, background: "#7c3aed" }} />
          </div>
        </div>
      )}

      {/* Weekly workout progress */}
      <div>
        <div style={styles.progressLabel}>
          <span style={styles.meta}>Weekly workout goal</span>
          <span style={styles.meta}>{Math.round(weekProgress)}%</span>
        </div>
        <div style={styles.progressTrack}>
          <div style={{ ...styles.progressFill, width: `${weekProgress}%`, background: "#059669" }} />
        </div>
      </div>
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
    gap: 14,
    marginBottom: 16,
  },
  heading: { fontSize: 18, fontWeight: 600 },
  statusRow: {
    display: "flex",
    gap: 8,
  },
  statusPill: {
    flex: 1,
    padding: "10px 12px",
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 500,
    textAlign: "center",
  },
  winBanner: {
    background: "#1a1200",
    border: "1px solid #854d0e",
    color: "#fbbf24",
    borderRadius: 10,
    padding: "10px 14px",
    fontSize: 14,
    fontWeight: 500,
    textAlign: "center",
  },
  statGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: 10,
  },
  stat: {
    background: "#111",
    borderRadius: 10,
    padding: "12px",
    display: "flex",
    flexDirection: "column",
    gap: 4,
  },
  statLabel: { fontSize: 12, color: "#666" },
  statValue: { fontSize: 20, fontWeight: 600, color: "#f0f0f0" },
  progressLabel: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  progressTrack: {
    height: 8,
    background: "#2a2a2a",
    borderRadius: 99,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 99,
    transition: "width 0.4s ease",
  },
  meta: { fontSize: 13, color: "#888" },
};