const functions = require("firebase-functions");
const admin = require("firebase-admin");
const fetch = require("node-fetch");

admin.initializeApp();

// Summarization endpoint
exports.summarizeText = functions.https.onCall(async (data, context) => {
  const text = data.text;

  if (!text || text.trim() === "") {
    throw new functions.https.HttpsError("invalid-argument", "No text provided");
  }

  // Replace with your OpenAI API key in Firebase config
  const apiKey = functions.config().openai.key;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "Summarize the given text clearly." },
        { role: "user", content: text }
      ],
      max_tokens: 200,
    }),
  });

  const result = await response.json();

  return { summary: result.choices[0].message.content.trim() };
});
