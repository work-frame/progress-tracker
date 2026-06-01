import { useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { calcStreak, today } from "../utils/streak";

const WORKOUT_TYPES = ["Strength", "Cardio", "Yoga", "HIIT", "Walk", "Other"];

export default function WorkoutTracker() {
  const [workouts, setWorkouts] = useLocalStorage("workouts", []);
  const [weeklyGoal, setWeeklyGoal] = useLocalStorage("weekly-goal", 4);
  const [type, setType] = useState("Strength");
  const [duration, setDuration] = useState("");

  const streak = calcStreak(workouts.map((w) => w.date));

  const startOfWeek = (() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d;
  })();

  const thisWeek = workouts.filter((w) => new Date(w.date) >= startOfWeek);
  const weekProgress = Math.min((thisWeek.length / weeklyGoal) * 100, 100);
  const todayDone = workouts.some((w) => w.date === today());

  function logWorkout() {
    if (!duration || Number(duration) <= 0) return;
    setWorkouts((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        type,
        duration: Number(duration),
        date: today(),
      },
    ]);
    setDuration("");
  }

  return (
    <section style={styles.card}>
      <div style={styles.cardHeader}>
        <h2 style={styles.heading}>💪 Workouts</h2>
        <span style={styles.streak}>🔥 {streak} day streak</span>
      </div>

      {/* Workout type selector */}
      <div style={styles.typeGrid}>
        {WORKOUT_TYPES.map((t) => (
          <button
            key={t}
            style={{
              ...styles.typeBtn,
              ...(type === t ? styles.typeBtnActive : {}),
            }}
            onClick={() => setType(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Duration + log */}
      <div style={styles.row}>
        <input
          style={styles.input}
          type="number"
          placeholder="Duration (mins)"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && logWorkout()}
        />
        <button style={styles.btn} onClick={logWorkout}>
          Log
        </button>
      </div>

      {todayDone && (
        <p style={styles.meta}>✅ Workout logged today</p>
      )}

      {/* Weekly goal */}
      <div style={styles.row}>
        <span style={styles.meta}>Weekly goal</span>
        <input
          style={{ ...styles.input, width: 60, flex: "none" }}
          type="number"
          value={weeklyGoal}
          onChange={(e) => setWeeklyGoal(Number(e.target.value))}
        />
      </div>

      <div style={styles.progressTrack}>
        <div style={{ ...styles.progressFill, width: `${weekProgress}%` }} />
      </div>
      <p style={styles.meta}>
        {thisWeek.length} / {weeklyGoal} workouts this week &nbsp;·&nbsp;
        {Math.round(weekProgress)}% of goal
      </p>

      {/* Recent workouts */}
      {workouts.length > 0 && (
        <div style={styles.recentList}>
          {workouts
            .slice()
            .reverse()
            .slice(0, 5)
            .map((w) => (
              <div key={w.id} style={styles.recentItem}>
                <span>{w.type}</span>
                <span style={styles.meta}>{w.duration} mins · {w.date}</span>
              </div>
            ))}
        </div>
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
    background: "#002a1f",
    color: "#34d399",
    padding: "4px 12px",
    borderRadius: 99,
    fontSize: 13,
    fontWeight: 500,
  },
  typeGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: 8,
  },
  typeBtn: {
    padding: "8px 0",
    borderRadius: 8,
    border: "1px solid #333",
    background: "#111",
    color: "#888",
    fontSize: 13,
    cursor: "pointer",
  },
  typeBtnActive: {
    border: "1px solid #059669",
    background: "#002a1f",
    color: "#34d399",
    fontWeight: 600,
  },
  row: {
    display: "flex",
    gap: 8,
    alignItems: "center",
  },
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
    background: "#059669",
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
    background: "#059669",
    borderRadius: 99,
    transition: "width 0.4s ease",
  },
  meta: { fontSize: 13, color: "#888" },
  recentList: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    marginTop: 4,
  },
  recentItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 12px",
    background: "#111",
    borderRadius: 8,
    fontSize: 14,
  },
};