// routes/progress.js
import express from 'express';
import { db } from '../firebase.js';

const router = express.Router();

router.post('/save', async (req, res) => {
  const { uid, recentContent } = req.body;

  try {
    await db.collection("users").doc(uid).update({ recentContent });
    res.json({ message: "Progress saved" });
  } catch (err) {
    res.status(500).json({ message: "Failed to save progress" });
  }
});

export default router;
