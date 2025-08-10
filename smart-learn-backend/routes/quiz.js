// routes/quiz.js
import express from 'express';
import { db } from '../firebase.js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();
const router = express.Router();

// ✅ Initialize Gemini with correct model
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro-latest" });

// ✅ POST /quiz/generate
router.post("/generate", async (req, res) => {
  const { uid } = req.body;

  if (!uid) {
    return res.status(400).json({ message: "Missing user ID (uid)" });
  }

  try {
    const userRef = db.collection("users").doc(uid);
    const doc = await userRef.get();

    if (!doc.exists) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = doc.data();
    const contentText = user.recentContent || "Introduction to AI and Machine Learning";

    const prompt = `
Generate 5 multiple-choice quiz questions based on the following course material:
"${contentText}"

Each question should:
- Start with "Q1:", "Q2:", etc.
- Include 4 answer options (A-D), each on a new line.
- Mention the correct answer option with "(answer)" next to it.
`;

    const result = await model.generateContent(prompt);
    const quizText = result.response.text();

    res.json({ quiz: quizText });

  } catch (err) {
    console.error("Gemini quiz generation error:", err.message);
    res.status(500).json({ message: "Failed to generate quiz" });
  }
});

export default router;
