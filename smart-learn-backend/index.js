// index.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();


import profileRoutes from './routes/profile.js';
import contentRoutes from './routes/content.js';
import quizRoutes from './routes/quiz.js';
import progressRoutes from './routes/progress.js';
import recommendationRoutes from './routes/recommendation.js';
import feedbackRoutes from './routes/feedback.js';
import practiceRoutes from './routes/practice.js'; 

const app = express();
app.use(cors());
app.use(express.json());

app.use("/profile", profileRoutes);
app.use("/content", contentRoutes);
app.use("/quiz", quizRoutes);
app.use("/progress", progressRoutes);
app.use("/recommend", recommendationRoutes);
app.use('/feedback', feedbackRoutes);
app.use('/practice', practiceRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Smart Learn backend running on http://localhost:${PORT}`);
});
