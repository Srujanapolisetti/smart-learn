// routes/feedback.js
import express from 'express';
import { db } from '../firebase.js';

const router = express.Router();

router.post('/submit', async (req, res) => {
  const { uid, course, rating, comments } = req.body;

  if (!uid || !course || !rating || !comments) {
    return res.status(400).json({ message: 'Missing fields' });
  }

  try {
    await db.collection('feedback').add({
      uid,
      course,
      rating: parseInt(rating),
      comments,
      timestamp: new Date()
    });
    res.json({ message: "Feedback submitted successfully." });
  } catch (err) {
    console.error("Feedback error:", err);
    res.status(500).json({ message: "Error submitting feedback." });
  }
});

export default router;
