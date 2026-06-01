import Dashboard from "./components/Dashboard";
import ReadingTracker from "./components/ReadingTracker";
import WorkoutTracker from "./components/WorkoutTracker";

export default function App() {
  return (
    <main style={{ maxWidth: 480, margin: "0 auto", padding: "1rem" }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: "1.5rem" }}>
        Progress Tracker
      </h1>
      <Dashboard />
      <ReadingTracker />
      <div style={{ height: 16 }} />
      <WorkoutTracker />
    </main>
  );
}