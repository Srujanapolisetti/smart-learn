// routes/practice.js
import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/generate', async (req, res) => {
  const { course } = req.body;

  if (!course) {
    return res.status(400).json({ error: "Missing course name" });
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

    const prompt = `Generate 5 programming practice questions for the topic "${course}". Questions should be clear and helpful for learners.`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const questions = text
      .split('\n')
      .filter(line => line.trim().length > 0)
      .map(line => line.replace(/^\d+\.?/, '').trim())
      .slice(0, 5);

    res.json({ questions });
  } catch (err) {
    console.error("Gemini error:", err);
    res.status(500).json({ error: "Failed to generate questions" });
  }
});

export default router;
