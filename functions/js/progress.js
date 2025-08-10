// js/progress.js

export async function updateProgress(courseName, progressData) {
  const uid = localStorage.getItem("currentUserUID");
  if (!uid) return;

  try {
    await fetch("http://localhost:3000/progress/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid, course: courseName, progress: progressData }),
    });
  } catch (err) {
    console.error("Failed to update progress", err);
  }
}

export async function fetchProgress() {
  const uid = localStorage.getItem("currentUserUID");
  if (!uid) return {};

  try {
    const res = await fetch(`http://localhost:3000/progress/${uid}`);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Failed to fetch progress", err);
    return {};
  }
}
