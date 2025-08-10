import express from 'express';
import { db } from '../firebase.js';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { GetListByKeyword } from 'youtube-search-api';

const router = express.Router();

// ✅ Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// 🔹 In-memory user preferences for video difficulty
const userPreferences = {}; // { email: { topic: "easy" } }

// 🔹 Generate topic list + explanation using Gemini
router.post("/text/generate", async (req, res) => {
  const { course, difficulty, email } = req.body;

  const prompt = `List 10 ${difficulty} level topics for a course on ${course}.
Then, for each topic, write a clear and simple explanation suitable for ${difficulty} learners.
Respond in JSON format like: 
{ "topics": [ { "title": "Topic Name", "description": "..." }, ... ] }`;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    const result = await model.generateContent([prompt]);
    const output = await result.response.text();

    const jsonStart = output.indexOf("{");
    const clean = output.slice(jsonStart).trim();
    const parsed = JSON.parse(clean);

    // Save to Firebase
    if (email) {
      await db.collection("users").doc(email).set({
        recentCourse: course,
        recentDifficulty: difficulty,
        recentTopics: parsed.topics,
      }, { merge: true });
    }

    res.json(parsed);
  } catch (err) {
    console.error("Gemini Error:", err.message);
    res.status(500).json({ error: "Failed to generate content." });
  }
});

// 🔹 Summarize topic content using Gemini
router.post("/text/summarize", async (req, res) => {
  const { text } = req.body;
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });
    const result = await model.generateContent([`Summarize this educational content:\n\n${text}`]);
    const summary = await result.response.text();
    res.json({ summary });
  } catch (err) {
    console.error("Summarization error:", err.message);
    res.status(500).json({ summary: "Failed to summarize." });
  }
});

// 🔹 Get YouTube videos by topic and difficulty
router.get("/videos/:topic/:level/:email?", async (req, res) => {
  const { topic, level, email } = req.params;

  try {
    const query = `${topic.replace(/-/g, ' ')} tutorial ${level} level`;
    const result = await GetListByKeyword(query, false, 3);
    const urls = result.items
      .filter(item => item.id && item.id.length > 0)
      .map(item => `https://www.youtube.com/embed/${item.id}`);

    if (email) {
      userPreferences[email] = userPreferences[email] || {};
      userPreferences[email][topic] = level;

      // Save to Firebase (merge mode)
      await db.collection("users").doc(email).set({
        videoPreferences: {
          [topic]: level
        }
      }, { merge: true });
    }

    res.json({ videos: urls });
  } catch (err) {
    console.error("YouTube Error:", err.message);
    res.status(500).json({ videos: [] });
  }
});

// 🔹 Recommend next video level for a user based on history
router.get("/recommend/videos/:topic/:email", async (req, res) => {
  const { topic, email } = req.params;

  const difficultyOrder = ["easy", "medium", "hard"];
  let nextLevel = "easy"; // default

  try {
    const doc = await db.collection("users").doc(email).get();
    const userData = doc.exists ? doc.data() : {};

    const previousLevel = userData?.videoPreferences?.[topic] || "easy";
    const currentIndex = difficultyOrder.indexOf(previousLevel);

    if (currentIndex < 2 && currentIndex >= 0) {
      nextLevel = difficultyOrder[currentIndex + 1];
    } else {
      nextLevel = "hard";
    }

    const query = `${topic.replace(/-/g, ' ')} tutorial ${nextLevel} level`;
    const result = await GetListByKeyword(query, false, 3);
    const urls = result.items
      .filter(item => item.id && item.id.length > 0)
      .map(item => `https://www.youtube.com/embed/${item.id}`);

    res.json({ recommendedLevel: nextLevel, videos: urls });
  } catch (err) {
    console.error("Recommendation Error:", err.message);
    res.status(500).json({ error: "Failed to fetch recommended videos." });
  }
});

export default router;
