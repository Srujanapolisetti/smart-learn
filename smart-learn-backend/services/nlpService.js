// services/nlpService.js
import natural from 'natural';
const tokenizer = new natural.WordTokenizer();
const apiKey = process.env.GEMINI_API_KEY;

export async function analyzeInterests(courses) {
  // Simple token frequency, can be replaced by more complex embeddings or ML models
  const tokens = courses.flatMap(c => tokenizer.tokenize(c.toLowerCase()));
  const freq = tokens.reduce((acc, t) => { acc[t] = (acc[t]||0)+1; return acc; }, {});
  return freq; // e.g. { java:2, ai:1 }
}
