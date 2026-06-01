// Returns today's date as a "YYYY-MM-DD" string
export function today() {
  return new Date().toISOString().split("T")[0];
}

// Takes an array of date strings and returns the current streak count
export function calcStreak(dates) {
  if (!dates.length) return 0;

  // Remove duplicates (multiple logs on same day = 1 streak day)
  // then sort most recent first
  const unique = [...new Set(dates)].sort((a, b) => (a < b ? 1 : -1));

  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);

  let streak = 0;
  let cursor = todayDate;

  for (const dateStr of unique) {
    const d = new Date(dateStr);
    d.setHours(0, 0, 0, 0);

    const diffDays = (cursor - d) / (1000 * 60 * 60 * 24);

    if (diffDays === 0 || diffDays === 1) {
      streak++;
      cursor = d;
    } else {
      break;
    }
  }

  return streak;
}