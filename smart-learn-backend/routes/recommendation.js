// routes/recommendation.js
import express from 'express';
import { analyzeInterests } from '../services/nlpService.js';
import { recommendContent } from '../services/recommenderService.js';
import { db } from '../firebase.js';

const router = express.Router();

router.get('/recommend/:email', async (req, res) => {
  try {
    const snapshot = await db.collection("users").where("email", "==", req.params.email).get();
    if (snapshot.empty) return res.status(404).json({ error: 'Not found' });

    const profile = snapshot.docs[0].data();
    const nlp = await analyzeInterests(profile.courses);
    const recs = await recommendContent(profile, nlp);

    res.send({ recommendations: recs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal error" });
  }
});

export default router;
