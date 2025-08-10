// routes/profile.js
import express from 'express';
import { db } from '../firebase.js';

const router = express.Router();

router.get('/interests/:email', async (req, res) => {
  const email = req.params.email;
  try {
    const snapshot = await db.collection("users").where("email", "==", email).get();
    if (snapshot.empty) {
      return res.status(404).json({ message: "User not found" });
    }
    const user = snapshot.docs[0].data();
    res.json({ courses: user.courses || [] });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch interests" });
  }
});

export default router;
