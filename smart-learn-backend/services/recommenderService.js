export async function recommendContent(profile, nlpProfile) {
  const recs = [];

  const allCourses = [
    "java",
    "python",
    "web development",
    "ai",
    "ml"
  ];

  for (const key of allCourses) {
    const interestScore = nlpProfile[key] || 0;
    const historyScore = profile.history?.[key] || 0;
    const totalScore = interestScore + historyScore;

    if (totalScore > 0) {
      recs.push({
        course: key,
        score: totalScore
      });
    }
  }

  // Sort recommendations by score descending
  return recs.sort((a, b) => b.score - a.score);
}
